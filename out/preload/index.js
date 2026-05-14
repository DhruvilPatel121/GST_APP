"use strict";
const electron = require("electron");
const preload = require("@electron-toolkit/preload");
const api = {
  auth: {
    login: (email, password) => electron.ipcRenderer.invoke("auth:login", { email, password }),
    signup: ({ username, email, mobile, password }) => electron.ipcRenderer.invoke("auth:signup", { username, email, mobile, password }),
    logout: () => electron.ipcRenderer.invoke("auth:logout")
  },
  company: {
    list: (userId) => electron.ipcRenderer.invoke("company:list", { userId }),
    create: (userId, data) => electron.ipcRenderer.invoke("company:create", { userId, data }),
    update: (userId, id, data) => electron.ipcRenderer.invoke("company:update", { userId, id, data }),
    delete: (userId, id) => electron.ipcRenderer.invoke("company:delete", { userId, id })
  },
  item: {
    list: (companyId) => electron.ipcRenderer.invoke("item:list", { companyId }),
    create: (companyId, data) => electron.ipcRenderer.invoke("item:create", { companyId, data }),
    update: (companyId, id, data) => electron.ipcRenderer.invoke("item:update", { companyId, id, data }),
    delete: (companyId, id) => electron.ipcRenderer.invoke("item:delete", { companyId, id })
  }
};
if (process.contextIsolated) {
  try {
    electron.contextBridge.exposeInMainWorld("electron", preload.electronAPI);
    electron.contextBridge.exposeInMainWorld("api", api);
  } catch (error) {
    console.error(error);
  }
} else {
  window.electron = preload.electronAPI;
  window.api = api;
}
