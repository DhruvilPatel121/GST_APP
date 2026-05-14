import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  auth: {
    login: (email, password) => ipcRenderer.invoke('auth:login', { email, password }),
    signup: ({ username, email, mobile, password }) =>
      ipcRenderer.invoke('auth:signup', { username, email, mobile, password }),
    logout: () => ipcRenderer.invoke('auth:logout')
  },
  company: {
    list: (userId) => ipcRenderer.invoke('company:list', { userId }),
    create: (userId, data) => ipcRenderer.invoke('company:create', { userId, data }),
    update: (userId, id, data) => ipcRenderer.invoke('company:update', { userId, id, data }),
    delete: (userId, id) => ipcRenderer.invoke('company:delete', { userId, id })
  },
  item: {
    list: (companyId) => ipcRenderer.invoke('item:list', { companyId }),
    create: (companyId, data) => ipcRenderer.invoke('item:create', { companyId, data }),
    update: (companyId, id, data) => ipcRenderer.invoke('item:update', { companyId, id, data }),
    delete: (companyId, id) => ipcRenderer.invoke('item:delete', { companyId, id })
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
