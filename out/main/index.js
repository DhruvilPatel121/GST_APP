"use strict";
const utils = require("@electron-toolkit/utils");
const client = require("@prisma/client");
const bcrypt = require("bcryptjs");
const child_process = require("child_process");
const dotenv = require("dotenv");
const electron = require("electron");
const fs = require("fs");
const path = require("path");
const util = require("util");
const icon = path.join(__dirname, "../../resources/icon.png");
let prisma;
let isBootstrapping = true;
let mainWindow = null;
const execFileAsync = util.promisify(child_process.execFile);
const IDEMPOTENT_SCHEMA_ERROR_CODES = /* @__PURE__ */ new Set(["42P07", "42701", "42710"]);
const REQUIRED_TABLES = ["User", "Company", "Item"];
const gotSingleInstanceLock = electron.app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  electron.app.quit();
}
electron.app.on("second-instance", () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) {
      mainWindow.restore();
    }
    mainWindow.show();
    mainWindow.focus();
  }
});
function splitSqlStatements(sql) {
  const withoutLineComments = sql.split(/\r?\n/).filter((line) => !line.trim().startsWith("--")).join("\n");
  const statements = [];
  let current = "";
  let inSingleQuote = false;
  let inDoubleQuote = false;
  for (let i = 0; i < withoutLineComments.length; i += 1) {
    const char = withoutLineComments[i];
    const nextChar = withoutLineComments[i + 1];
    if (char === "'" && !inDoubleQuote) {
      current += char;
      if (inSingleQuote && nextChar === "'") {
        current += nextChar;
        i += 1;
      } else {
        inSingleQuote = !inSingleQuote;
      }
      continue;
    }
    if (char === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
      current += char;
      continue;
    }
    if (char === ";" && !inSingleQuote && !inDoubleQuote) {
      const statement = current.trim();
      if (statement) {
        statements.push(statement);
      }
      current = "";
      continue;
    }
    current += char;
  }
  const trailing = current.trim();
  if (trailing) {
    statements.push(trailing);
  }
  return statements;
}
function extractPgErrorCode(error) {
  const directCode = error?.meta?.code;
  if (typeof directCode === "string" && directCode.length === 5) {
    return directCode;
  }
  const message = error instanceof Error ? error.message : String(error);
  const match = message.match(/\b[0-9A-Z]{5}\b/);
  return match ? match[0] : null;
}
async function ensurePackagedDatabaseSchema() {
  if (!electron.app.isPackaged) {
    return;
  }
  const bootstrapPath = path.join(process.resourcesPath, "db", "schema-bootstrap.sql");
  if (!fs.existsSync(bootstrapPath)) {
    throw new Error(`Missing bootstrap SQL: ${bootstrapPath}`);
  }
  const sql = fs.readFileSync(bootstrapPath, "utf8");
  const statements = splitSqlStatements(sql);
  if (statements.length === 0) {
    return;
  }
  for (const statement of statements) {
    try {
      await prisma.$executeRawUnsafe(statement);
    } catch (error) {
      const pgCode = extractPgErrorCode(error);
      if (pgCode && IDEMPOTENT_SCHEMA_ERROR_CODES.has(pgCode)) {
        continue;
      }
      const details = error instanceof Error ? error.message : String(error);
      throw new Error(`Schema bootstrap failed: ${details}`);
    }
  }
}
function isSchemaMissingError(error) {
  const code = error?.code || extractPgErrorCode(error);
  if (code === "P2021" || code === "P2022" || code === "42P01") {
    return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  const normalized = message.toLowerCase();
  return normalized.includes("table") && normalized.includes("does not exist");
}
async function getMissingRequiredTables() {
  const quotedTableList = REQUIRED_TABLES.map((tableName) => `'${tableName.replace(/'/g, "''")}'`).join(", ");
  const rows = await prisma.$queryRawUnsafe(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN (${quotedTableList})
  `);
  const existing = new Set(rows.map((row) => row.table_name));
  return REQUIRED_TABLES.filter((tableName) => !existing.has(tableName));
}
async function ensureRequiredDbStructures() {
  if (!electron.app.isPackaged) {
    return;
  }
  const missingBefore = await getMissingRequiredTables();
  if (missingBefore.length === 0) {
    return;
  }
  console.warn(`[Schema Bootstrap] Missing tables detected: ${missingBefore.join(", ")}`);
  await ensurePackagedDatabaseSchema();
  const missingAfter = await getMissingRequiredTables();
  if (missingAfter.length > 0) {
    throw new Error(`Database schema is incomplete. Missing tables: ${missingAfter.join(", ")}`);
  }
}
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function extractDatabaseUrl(envContent) {
  for (const line of envContent.split(/\r?\n/)) {
    const match = line.match(/^\s*DATABASE_URL\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const raw = match[1].trim();
    if (raw.startsWith('"') && raw.endsWith('"') || raw.startsWith("'") && raw.endsWith("'")) {
      return raw.slice(1, -1);
    }
    return raw;
  }
  return "";
}
function buildEnvContentWithDatabaseUrl(existingEnvContent, databaseUrl) {
  const sanitizedDatabaseUrl = databaseUrl.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const databaseLine = `DATABASE_URL="${sanitizedDatabaseUrl}"`;
  if (!existingEnvContent?.trim()) {
    return `${databaseLine}
`;
  }
  const hasDatabaseLine = /^\s*DATABASE_URL\s*=.*$/m.test(existingEnvContent);
  if (hasDatabaseLine) {
    return existingEnvContent.replace(/^\s*DATABASE_URL\s*=.*$/m, databaseLine);
  }
  const needsTrailingNewline = !existingEnvContent.endsWith("\n");
  return `${existingEnvContent}${needsTrailingNewline ? "\n" : ""}${databaseLine}
`;
}
function parseDatabaseUrlParts(databaseUrl) {
  const defaults = {
    user: "gst",
    password: "gst",
    server: "localhost:5432",
    database: "gstdb"
  };
  if (!databaseUrl?.trim()) {
    return defaults;
  }
  try {
    const url = new URL(databaseUrl);
    const user = decodeURIComponent(url.username || "") || defaults.user;
    const password = decodeURIComponent(url.password || "") || defaults.password;
    const server = url.host || defaults.server;
    const database = decodeURIComponent(url.pathname.replace(/^\//, "") || "") || defaults.database;
    return { user, password, server, database };
  } catch {
    return defaults;
  }
}
function buildPostgresDatabaseUrl({ user, password, server, database }) {
  const encodedUser = encodeURIComponent((user || "").trim());
  const encodedPassword = encodeURIComponent((password || "").trim());
  const normalizedServer = (server || "").trim();
  const encodedDatabase = encodeURIComponent((database || "").trim());
  return `postgresql://${encodedUser}:${encodedPassword}@${normalizedServer}/${encodedDatabase}?schema=public`;
}
async function validateDatabaseConnection(databaseUrl) {
  const testPrisma = new client.PrismaClient({
    datasources: {
      db: { url: databaseUrl }
    }
  });
  try {
    await testPrisma.$connect();
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: message };
  } finally {
    await testPrisma.$disconnect().catch(() => {
    });
  }
}
async function ensureLocalDatabaseSchema() {
  if (!process.env.DATABASE_URL || electron.app.isPackaged) {
    return;
  }
  try {
    const schemaPath = path.join(process.cwd(), "prisma", "schema.prisma");
    const { stdout, stderr } = await execFileAsync(
      "node",
      [path.join(process.cwd(), "node_modules", "prisma", "build", "index.js"), "db", "push", "--skip-generate", "--schema", schemaPath],
      {
        env: process.env,
        timeout: 6e4
      }
    );
    if (stdout?.trim()) {
      console.log("[Prisma Schema Sync]", stdout.trim());
    }
    if (stderr?.trim()) {
      console.warn("[Prisma Schema Sync]", stderr.trim());
    }
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);
    console.warn(`Warning: Schema sync failed (${details}). Run 'npx prisma db push' manually if needed.`);
  }
}
async function promptForDatabaseConfig(initialConfig, destinationLabel) {
  return new Promise((resolve) => {
    let settled = false;
    let validating = false;
    const done = (value) => {
      if (settled) return;
      settled = true;
      electron.ipcMain.removeListener("database-url:submit", onSubmit);
      electron.ipcMain.removeListener("database-url:cancel", onCancel);
      resolve(value);
    };
    const onSubmit = async (_event, value) => {
      if (validating) {
        return;
      }
      if (!value || typeof value !== "object") {
        if (!promptWindow.isDestroyed()) {
          promptWindow.webContents.send(
            "database-url:validation-error",
            "Please provide valid database details."
          );
        }
        return;
      }
      validating = true;
      if (!promptWindow.isDestroyed()) {
        promptWindow.webContents.send("database-url:validation-state", {
          validating: true,
          message: "Validating database connection..."
        });
      }
      const databaseUrl = buildPostgresDatabaseUrl(value);
      const validation = await validateDatabaseConnection(databaseUrl);
      validating = false;
      if (!validation.ok) {
        if (!promptWindow.isDestroyed()) {
          promptWindow.webContents.send("database-url:validation-state", {
            validating: false,
            message: validation.error || "Unable to connect to database."
          });
        }
        return;
      }
      done(value);
      if (!promptWindow.isDestroyed()) promptWindow.close();
    };
    const onCancel = () => {
      done(null);
      if (!promptWindow.isDestroyed()) promptWindow.close();
    };
    electron.ipcMain.on("database-url:submit", onSubmit);
    electron.ipcMain.on("database-url:cancel", onCancel);
    const promptWindow = new electron.BrowserWindow({
      width: 760,
      height: 460,
      show: false,
      autoHideMenuBar: true,
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      modal: true,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false
      }
    });
    promptWindow.on("closed", () => {
      done(null);
    });
    const initialUser = escapeHtml(initialConfig?.user || "");
    const initialPassword = escapeHtml(initialConfig?.password || "");
    const initialServer = escapeHtml(initialConfig?.server || "");
    const initialDatabase = escapeHtml(initialConfig?.database || "");
    const escapedDestinationLabel = escapeHtml(destinationLabel || ".env");
    const html = `<!doctype html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Database Setup</title>
  <style>
    body { font-family: Segoe UI, sans-serif; margin: 0; background: #f5f7fb; color: #1b1f24; }
    .wrap { padding: 20px 20px 16px; box-sizing: border-box; min-height: 100vh; display: flex; flex-direction: column; }
    h2 { margin: 0 0 8px; font-size: 20px; }
    .intro { margin: 0 0 12px; color: #4b5563; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; }
    .field { display: flex; flex-direction: column; }
    .field-full { grid-column: 1 / -1; }
    label { margin: 0 0 6px; font-size: 12px; color: #475569; font-weight: 600; }
    input { width: 100%; box-sizing: border-box; padding: 10px 12px; font-size: 14px; border: 1px solid #cbd5e1; border-radius: 8px; }
    input:focus { outline: none; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16); }
    .hint { margin-top: 8px; font-size: 12px; color: #64748b; }
    .error { margin-top: 8px; font-size: 12px; color: #b91c1c; min-height: 16px; }
    .actions { margin-top: 12px; padding-top: 10px; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; gap: 8px; }
    button { border: 0; border-radius: 8px; padding: 9px 14px; font-size: 14px; cursor: pointer; }
    .cancel { background: #e2e8f0; color: #111827; }
    .save { background: #2563eb; color: white; }
  </style>
</head>
<body>
  <div class="wrap">
    <h2>First Launch Database Setup</h2>
    <p class="intro">Enter PostgreSQL connection details. The app will generate DATABASE_URL automatically.</p>
    <div class="grid">
      <div class="field">
        <label for="dbUser">DB User</label>
        <input id="dbUser" value="${initialUser}" placeholder="gst" autofocus />
      </div>
      <div class="field">
        <label for="dbPassword">DB Password</label>
        <input id="dbPassword" type="password" value="${initialPassword}" placeholder="gst" />
      </div>
      <div class="field field-full">
        <label for="dbServer">DB Server</label>
        <input id="dbServer" value="${initialServer}" placeholder="localhost:5432" />
      </div>
      <div class="field field-full">
        <label for="dbName">DB Name</label>
        <input id="dbName" value="${initialDatabase}" placeholder="gstdb" />
      </div>
    </div>
    <div class="hint">This value will be stored at ${escapedDestinationLabel}</div>
    <div class="error" id="errorMsg"></div>
    <div class="actions">
      <button class="cancel" id="cancelBtn">Cancel</button>
      <button class="save" id="saveBtn">Save</button>
    </div>
  </div>
  <script>
    const { ipcRenderer } = require('electron')
    const dbUser = document.getElementById('dbUser')
    const dbPassword = document.getElementById('dbPassword')
    const dbServer = document.getElementById('dbServer')
    const dbName = document.getElementById('dbName')
    const errorMsg = document.getElementById('errorMsg')

    const saveBtn = document.getElementById('saveBtn')

    const validate = () => {
      if (!dbUser.value.trim()) return 'DB User is required.'
      if (!dbPassword.value.trim()) return 'DB Password is required.'
      if (!dbServer.value.trim()) return 'DB Server is required.'
      if (!dbName.value.trim()) return 'DB Name is required.'
      return ''
    }

    const save = () => {
      const error = validate()
      if (error) {
        errorMsg.textContent = error
        return
      }

      errorMsg.textContent = ''
      ipcRenderer.send('database-url:submit', {
        user: dbUser.value.trim(),
        password: dbPassword.value.trim(),
        server: dbServer.value.trim(),
        database: dbName.value.trim()
      })
    }

    const cancel = () => ipcRenderer.send('database-url:cancel')

    saveBtn.addEventListener('click', save)
    document.getElementById('cancelBtn').addEventListener('click', cancel)

    ipcRenderer.on('database-url:validation-state', (_event, payload) => {
      const validating = Boolean(payload?.validating)
      saveBtn.disabled = validating
      saveBtn.textContent = validating ? 'Checking...' : 'Save'
      errorMsg.textContent = payload?.message || ''
    })

    ipcRenderer.on('database-url:validation-error', (_event, message) => {
      saveBtn.disabled = false
      saveBtn.textContent = 'Save'
      errorMsg.textContent = message || 'Please provide valid database details.'
    })

    const inputs = [dbUser, dbPassword, dbServer, dbName]
    inputs.forEach((input) => input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') save()
      if (event.key === 'Escape') cancel()
    }))
  <\/script>
</body>
</html>`;
    promptWindow.once("ready-to-show", () => promptWindow.show());
    promptWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
  });
}
async function ensurePrimaryEnvFile() {
  const primaryEnvPath = electron.app.isPackaged ? path.join(electron.app.getPath("userData"), ".env") : path.join(process.cwd(), ".env");
  if (fs.existsSync(primaryEnvPath)) {
    return true;
  }
  const templatePath = electron.app.isPackaged ? path.join(process.resourcesPath, "env", ".env.template") : path.join(process.cwd(), ".env.template");
  const templateContent = fs.existsSync(templatePath) ? fs.readFileSync(templatePath, "utf8") : 'DATABASE_URL=""\n';
  const templateDatabaseUrl = extractDatabaseUrl(templateContent);
  const parsedInitialConfig = parseDatabaseUrlParts(templateDatabaseUrl);
  const enteredDatabaseConfig = await promptForDatabaseConfig(parsedInitialConfig, primaryEnvPath);
  if (!enteredDatabaseConfig) {
    electron.app.quit();
    return false;
  }
  const enteredDatabaseUrl = buildPostgresDatabaseUrl(enteredDatabaseConfig);
  const envContent = buildEnvContentWithDatabaseUrl(templateContent, enteredDatabaseUrl);
  fs.mkdirSync(path.dirname(primaryEnvPath), { recursive: true });
  fs.writeFileSync(primaryEnvPath, envContent, "utf8");
  console.log(`Created env file from prompt: ${primaryEnvPath}`);
  return true;
}
async function loadDatabaseUrlFromEnvFiles() {
  if (process.env.DATABASE_URL) {
    return true;
  }
  const candidateEnvPaths = [];
  if (electron.app.isPackaged) {
    const ensured = await ensurePrimaryEnvFile();
    if (!ensured) {
      return false;
    }
    const userEnvPath = path.join(electron.app.getPath("userData"), ".env");
    candidateEnvPaths.push(userEnvPath);
    candidateEnvPaths.push(path.join(process.resourcesPath, ".env"));
  } else {
    const ensured = await ensurePrimaryEnvFile();
    if (!ensured) {
      return false;
    }
    candidateEnvPaths.push(path.join(process.cwd(), ".env"));
    candidateEnvPaths.push(path.join(electron.app.getAppPath(), ".env"));
  }
  for (const envPath of candidateEnvPaths) {
    if (!fs.existsSync(envPath)) {
      continue;
    }
    dotenv.config({ path: envPath, override: false });
    if (process.env.DATABASE_URL) {
      console.log(`Loaded DATABASE_URL from: ${envPath}`);
      return true;
    }
  }
  return true;
}
async function createDefaultUsers() {
  const count = await prisma.user.count();
  if (count > 0) return;
  const password1 = await bcrypt.hash("user1", 10);
  const password2 = await bcrypt.hash("user2", 10);
  await prisma.user.createMany({
    data: [
      {
        username: "user1",
        email: "user1@example.com",
        mobile: "9000000001",
        passwordHash: password1
      },
      {
        username: "user2",
        email: "user2@example.com",
        mobile: "9000000002",
        passwordHash: password2
      }
    ]
  });
  console.log("Default users created");
}
function registerIpcHandlers() {
  electron.ipcMain.handle("auth:signup", async (event, { username, email, mobile, password }) => {
    try {
      if (!username?.trim() || !email?.trim() || !mobile?.trim() || !password?.trim()) {
        return { ok: false, error: "Please fill in all fields" };
      }
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        return { ok: false, error: "Invalid email format" };
      }
      if (!/^\d{10}$/.test(mobile)) {
        return { ok: false, error: "Mobile number must be 10 digits" };
      }
      if (password.length < 3) {
        return { ok: false, error: "Password must be at least 3 characters" };
      }
      const existing = await prisma.user.findFirst({
        where: {
          OR: [{ username }, { email }]
        }
      });
      if (existing) {
        return { ok: false, error: "Username or email already exists" };
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({
        data: {
          username,
          email,
          mobile,
          passwordHash
        },
        select: {
          id: true,
          username: true,
          email: true,
          mobile: true,
          createdAt: true
        }
      });
      return {
        ok: true,
        user,
        message: "Account created successfully! You can now sign in."
      };
    } catch (error) {
      console.error("Signup error:", error);
      return { ok: false, error: "Unexpected error during signup" };
    }
  });
  electron.ipcMain.handle("auth:login", async (event, { email, password }) => {
    try {
      if (!email?.trim() || !password?.trim()) {
        return { ok: false, error: "Please enter email and password" };
      }
      const user = await prisma.user.findUnique({
        where: { email }
      });
      if (!user) {
        return { ok: false, error: "Invalid email or password" };
      }
      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match) {
        return { ok: false, error: "Invalid email or password" };
      }
      return {
        ok: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          mobile: user.mobile
        }
      };
    } catch (error) {
      console.error("Login error:", error);
      return { ok: false, error: "Unexpected error during login" };
    }
  });
  electron.ipcMain.handle("auth:logout", async () => {
    return { ok: true };
  });
  electron.ipcMain.handle("company:list", async (event, { userId }) => {
    try {
      const companies = await prisma.company.findMany({
        where: { userId: Number(userId) },
        orderBy: { createdAt: "asc" }
      });
      return { ok: true, companies };
    } catch (error) {
      console.error("company:list error:", error);
      return { ok: false, error: "Failed to load companies" };
    }
  });
  electron.ipcMain.handle("company:create", async (event, { userId, data }) => {
    try {
      const company = await prisma.company.create({
        data: {
          ...data,
          userId: Number(userId)
        }
      });
      return { ok: true, company };
    } catch (error) {
      console.error("company:create error:", error);
      return { ok: false, error: "Failed to create company" };
    }
  });
  electron.ipcMain.handle("company:update", async (event, { userId, id, data }) => {
    try {
      const existing = await prisma.company.findUnique({ where: { id: Number(id) } });
      if (!existing || existing.userId !== Number(userId)) {
        return { ok: false, error: "Company not found" };
      }
      const company = await prisma.company.update({
        where: { id: Number(id) },
        data
      });
      return { ok: true, company };
    } catch (error) {
      console.error("company:update error:", error);
      return { ok: false, error: "Failed to update company" };
    }
  });
  electron.ipcMain.handle("company:delete", async (event, { userId, id }) => {
    try {
      const existing = await prisma.company.findUnique({ where: { id: Number(id) } });
      if (!existing || existing.userId !== Number(userId)) {
        return { ok: false, error: "Company not found" };
      }
      await prisma.company.delete({ where: { id: Number(id) } });
      return { ok: true };
    } catch (error) {
      console.error("company:delete error:", error);
      return { ok: false, error: "Failed to delete company" };
    }
  });
  electron.ipcMain.handle("item:list", async (event, { companyId }) => {
    try {
      const parsedCompanyId = Number(companyId);
      console.log("item:list companyId:", parsedCompanyId, typeof parsedCompanyId);
      const items = await prisma.item.findMany({
        where: { companyId: parsedCompanyId },
        orderBy: { createdAt: "asc" }
      });
      return { ok: true, items };
    } catch (error) {
      console.error("item:list error:", error);
      return { ok: false, error: "Failed to load items" };
    }
  });
  electron.ipcMain.handle("item:create", async (event, { companyId, data }) => {
    try {
      const parsedCompanyId = Number(companyId);
      console.log("item:create companyId:", parsedCompanyId, typeof parsedCompanyId);
      const item = await prisma.item.create({
        data: {
          ...data,
          companyId: parsedCompanyId,
          gstRate: parseInt(data.gstRate) || 0,
          cessPercent: parseFloat(data.cessPercent) || 0,
          salesPrice: parseFloat(data.salesPrice) || 0,
          purchasePrice: parseFloat(data.purchasePrice) || 0,
          openingQuantity: parseFloat(data.openingQuantity) || 0,
          valuationRate: parseFloat(data.valuationRate) || 0,
          openingValue: parseFloat(data.openingValue) || 0,
          reorderLevel: parseFloat(data.reorderLevel) || 0,
          lowStockAlert: parseFloat(data.lowStockAlert) || 0
        }
      });
      return { ok: true, item };
    } catch (error) {
      console.error("item:create error:", error);
      return { ok: false, error: "Failed to create item" };
    }
  });
  electron.ipcMain.handle("item:update", async (event, { companyId, id, data }) => {
    try {
      const parsedCompanyId = Number(companyId);
      const parsedId = Number(id);
      console.log("item:update companyId:", parsedCompanyId, "id:", parsedId);
      const existing = await prisma.item.findUnique({ where: { id: parsedId } });
      if (!existing || existing.companyId !== parsedCompanyId) {
        return { ok: false, error: "Item not found" };
      }
      const item = await prisma.item.update({
        where: { id: parsedId },
        data: {
          ...data,
          companyId: parsedCompanyId,
          gstRate: parseInt(data.gstRate) || 0,
          cessPercent: parseFloat(data.cessPercent) || 0,
          salesPrice: parseFloat(data.salesPrice) || 0,
          purchasePrice: parseFloat(data.purchasePrice) || 0,
          openingQuantity: parseFloat(data.openingQuantity) || 0,
          valuationRate: parseFloat(data.valuationRate) || 0,
          openingValue: parseFloat(data.openingValue) || 0,
          reorderLevel: parseFloat(data.reorderLevel) || 0,
          lowStockAlert: parseFloat(data.lowStockAlert) || 0
        }
      });
      return { ok: true, item };
    } catch (error) {
      console.error("item:update error:", error);
      return { ok: false, error: "Failed to update item" };
    }
  });
  electron.ipcMain.handle("item:delete", async (event, { companyId, id }) => {
    try {
      const parsedCompanyId = Number(companyId);
      const parsedId = Number(id);
      console.log("item:delete companyId:", parsedCompanyId, "id:", parsedId);
      const existing = await prisma.item.findUnique({ where: { id: parsedId } });
      if (!existing || existing.companyId !== parsedCompanyId) {
        return { ok: false, error: "Item not found" };
      }
      await prisma.item.delete({ where: { id: parsedId } });
      return { ok: true };
    } catch (error) {
      console.error("item:delete error:", error);
      return { ok: false, error: "Failed to delete item" };
    }
  });
}
function createWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...process.platform === "linux" ? { icon } : {},
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false
    }
  });
  const forceShowTimer = setTimeout(() => {
    if (!mainWindow.isDestroyed() && !mainWindow.isVisible()) {
      mainWindow.show();
    }
  }, 2500);
  mainWindow.on("ready-to-show", () => {
    clearTimeout(forceShowTimer);
    mainWindow.show();
  });
  mainWindow.on("closed", () => {
    clearTimeout(forceShowTimer);
    mainWindow = null;
  });
  mainWindow.on("unresponsive", () => {
    console.error("Main window became unresponsive while rendering UI.");
  });
  mainWindow.webContents.on("render-process-gone", (_event, details) => {
    console.error("Renderer process exited unexpectedly:", details);
  });
  mainWindow.webContents.setWindowOpenHandler((details) => {
    electron.shell.openExternal(details.url);
    return { action: "deny" };
  });
  const devServerUrl = process.env["ELECTRON_RENDERER_URL"];
  let retriedDevLoad = false;
  mainWindow.webContents.on(
    "did-fail-load",
    (_event, errorCode, errorDescription, validatedURL) => {
      clearTimeout(forceShowTimer);
      console.error("Renderer failed to load:", {
        errorCode,
        errorDescription,
        validatedURL
      });
      if (!mainWindow.isDestroyed() && !mainWindow.isVisible()) {
        mainWindow.show();
      }
      if (!utils.is.dev) {
        electron.dialog.showErrorBox(
          "UI failed to load",
          `The application UI failed to load.

Error: ${errorDescription} (${errorCode})
URL: ${validatedURL || "N/A"}`
        );
      }
      if (utils.is.dev && devServerUrl && !retriedDevLoad) {
        retriedDevLoad = true;
        setTimeout(() => {
          if (!mainWindow.isDestroyed()) {
            mainWindow.loadURL(devServerUrl).catch((err) => {
              console.error("Retrying renderer load failed:", err);
            });
          }
        }, 1e3);
      }
    }
  );
  if (utils.is.dev && devServerUrl) {
    mainWindow.loadURL(devServerUrl).catch((err) => {
      console.error("Initial renderer load failed:", err);
    });
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html")).catch((err) => {
      console.error("Loading packaged renderer failed:", err);
    });
  }
}
electron.app.whenReady().then(async () => {
  utils.electronApp.setAppUserModelId("com.electron");
  electron.app.on("browser-window-created", (_, window) => {
    utils.optimizer.watchWindowShortcuts(window);
  });
  electron.ipcMain.on("ping", () => console.log("pong"));
  const envReady = await loadDatabaseUrlFromEnvFiles();
  if (!envReady) {
    return;
  }
  if (!process.env.DATABASE_URL) {
    const expectedPath = path.join(electron.app.getPath("userData"), ".env");
    electron.dialog.showErrorBox(
      "Database configuration missing",
      `DATABASE_URL is not set. Create ${expectedPath} with a valid DATABASE_URL entry and restart the app.`
    );
    electron.app.quit();
    return;
  }
  try {
    await ensureLocalDatabaseSchema();
    prisma = new client.PrismaClient();
    await prisma.$connect();
    await ensureRequiredDbStructures();
    await createDefaultUsers();
  } catch (err) {
    console.error("Failed to init Prisma / DB:", err);
    const message = isSchemaMissingError(err) ? "Database structure is missing or incomplete.\n\nThe app attempted an automatic repair, but could not finish it.\n\nPlease verify the database user has CREATE/ALTER privileges and relaunch the app." : String(err);
    electron.dialog.showErrorBox("Database initialization failed", message);
    isBootstrapping = false;
    return;
  }
  registerIpcHandlers();
  createWindow();
  isBootstrapping = false;
  electron.app.on("activate", function() {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
electron.app.on("window-all-closed", () => {
  if (isBootstrapping) {
    return;
  }
  if (utils.is.dev || process.platform !== "darwin") {
    electron.app.quit();
  }
});
electron.app.on("will-quit", () => {
  if (utils.is.dev) {
    process.exit(0);
  }
});
electron.app.on("before-quit", async () => {
  if (prisma) {
    await prisma.$disconnect().catch(() => {
    });
  }
});
