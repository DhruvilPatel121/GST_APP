-- Auto-generated file. Do not edit manually.
-- Regenerate with: npm run db:bootstrap:generate
-- CreateTable
CREATE TABLE IF NOT EXISTS "User" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "mobile" TEXT,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Company" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "companyName" TEXT NOT NULL,
    "authorizedSignatory" TEXT,
    "address" TEXT,
    "city" TEXT,
    "email" TEXT,
    "website" TEXT,
    "mobilePhone" TEXT,
    "officePhone" TEXT,
    "logo" TEXT,
    "notes" TEXT,
    "gstin" TEXT,
    "registrationType" TEXT,
    "state" TEXT,
    "stateCode" TEXT,
    "pan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Item" (
    "id" SERIAL NOT NULL,
    "companyId" INTEGER NOT NULL,
    "itemName" TEXT NOT NULL,
    "aliasSku" TEXT,
    "itemGroupCategory" TEXT,
    "uom" TEXT NOT NULL,
    "hsnCode" TEXT NOT NULL,
    "taxability" TEXT NOT NULL DEFAULT 'taxable',
    "gstRate" INTEGER NOT NULL DEFAULT 18,
    "cessPercent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "salesPrice" DOUBLE PRECISION NOT NULL,
    "purchasePrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "taxInclusive" BOOLEAN NOT NULL DEFAULT false,
    "openingQuantity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "valuationRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "openingValue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "reorderLevel" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "lowStockAlert" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maintainBatch" BOOLEAN NOT NULL DEFAULT false,
    "maintainExpiry" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Item_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "Company" ADD CONSTRAINT "Company_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Item" ADD CONSTRAINT "Item_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
