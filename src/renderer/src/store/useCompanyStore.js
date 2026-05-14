import { create } from 'zustand';

const useCompanyStore = create((set, get) => ({
  selectedCompanyId: null,

  setSelectedCompany: (companyId) => {
    const id = companyId ? parseInt(companyId) : null;
    set({ selectedCompanyId: id });

    // Always persist to localStorage
    if (id) {
      localStorage.setItem('gst_selectedCompanyId', id.toString());
    } else {
      localStorage.removeItem('gst_selectedCompanyId');
    }
  },

  getSelectedCompany: () => {
    const { selectedCompanyId } = get();

    // Return from state if available
    if (selectedCompanyId) {
      return selectedCompanyId;
    }

    // Fallback to localStorage
    const stored = localStorage.getItem('gst_selectedCompanyId');
    if (stored) {
      const id = parseInt(stored);
      set({ selectedCompanyId: id });
      return id;
    }

    return null;
  },

  clearSelectedCompany: () => {
    set({ selectedCompanyId: null });
    localStorage.removeItem('gst_selectedCompanyId');
  }
}));

export default useCompanyStore;
