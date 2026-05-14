import { create } from 'zustand';

const useTabStore = create((set, get) => ({
  tabs: [
    { id: 'dashboard', title: 'Dashboard', path: '/dashboard', closeable: false }
  ],
  activeTab: 'dashboard',
  currentNewTabId: null,
  pendingCloseTabId: null,

  openTab: (id, title, path) => {
    const { tabs, currentNewTabId, activeTab } = get();
    const existingTabIndex = tabs.findIndex(tab => tab.id === id);

    if (currentNewTabId && activeTab === currentNewTabId) {
      if (existingTabIndex !== -1) {
        const newTabs = tabs.filter(tab => tab.id !== currentNewTabId);
        set({ tabs: newTabs, activeTab: id, currentNewTabId: null });
      } else {
        const newTabs = tabs.map(tab =>
          tab.id === currentNewTabId
            ? { id, title, path, closeable: true }
            : tab
        );
        set({ tabs: newTabs, activeTab: id, currentNewTabId: null });
      }
      return;
    }

    if (existingTabIndex !== -1) {
      // Always update the path and title
      const newTabs = [...tabs];
      newTabs[existingTabIndex] = {
        ...newTabs[existingTabIndex],
        path,
        title
      };
      set({ tabs: newTabs, activeTab: id });
    } else {
      set({
        tabs: [...tabs, { id, title, path, closeable: true }],
        activeTab: id,
      });
    }
  },

  openNewTab: () => {
    const id = `new-tab-${Date.now()}`;
    const { tabs } = get();
    set({
      tabs: [...tabs, { id, title: 'New Tab', path: '/newtab', closeable: true }],
      activeTab: id,
      currentNewTabId: id,
    });
    return id;
  },

  replaceTab: (oldId, newId, title, path) => {
    const { tabs } = get();
    const existingTab = tabs.find(tab => tab.id === newId);
    if (existingTab) {
      const newTabs = tabs.filter(tab => tab.id !== oldId);
      set({ tabs: newTabs, activeTab: newId, currentNewTabId: null });
    } else {
      const newTabs = tabs.map(tab =>
        tab.id === oldId
          ? { id: newId, title, path, closeable: true }
          : tab
      );
      set({ tabs: newTabs, activeTab: newId, currentNewTabId: null });
    }
  },

  requestCloseTab: (id, isDirty) => {
    if (isDirty) {
      set({ pendingCloseTabId: id });
      return null;
    }
    return get().closeTab(id);
  },

  cancelClose: () => {
    set({ pendingCloseTabId: null });
  },

  closeTab: (id) => {
    const { tabs, activeTab, currentNewTabId } = get();
    const newTabs = tabs.filter(tab => tab.id !== id);
    if (currentNewTabId === id) {
      set({ currentNewTabId: null });
    }
    if (activeTab === id && newTabs.length > 0) {
      const lastTab = newTabs[newTabs.length - 1];
      set({ tabs: newTabs, activeTab: lastTab.id, pendingCloseTabId: null });
      return lastTab.path;
    }
    set({ tabs: newTabs, pendingCloseTabId: null });
    return null;
  },

  switchTab: (id) => {
    const { tabs } = get();
    const tab = tabs.find(t => t.id === id);
    if (tab) {
      set({ activeTab: id });
      return tab.path;
    }
    return null;
  },
}));

export default useTabStore;
