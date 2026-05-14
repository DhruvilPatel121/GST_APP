import { create } from 'zustand'

const useFormDirtyStore = create((set, get) => ({
  dirtyTabs: {},

  markDirty: (tabId) => {
    set((state) => ({
      dirtyTabs: { ...state.dirtyTabs, [tabId]: true }
    }))
  },

  markClean: (tabId) => {
    set((state) => {
      const updated = { ...state.dirtyTabs }
      delete updated[tabId]
      return { dirtyTabs: updated }
    })
  },

  isDirty: (tabId) => {
    return !!get().dirtyTabs[tabId]
  }
}))

export default useFormDirtyStore
