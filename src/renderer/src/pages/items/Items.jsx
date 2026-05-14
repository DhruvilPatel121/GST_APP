import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Snackbar, Alert } from '@mui/material';
import { InventoryOutlined } from '@mui/icons-material';
import ItemsView from './ItemsView';
import ItemsDelete from './ItemsDelete';
import useTabStore from '../../store/useTabStore';
import useCompanyStore from '../../store/useCompanyStore';

const Items = () => {
  const navigate = useNavigate();
  const { openTab } = useTabStore();
  const { selectedCompanyId, setSelectedCompany, getSelectedCompany } = useCompanyStore();

  const [companies, setCompanies] = useState([]);
  const [items, setItems] = useState([]);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const getCurrentUser = () => {
    const auth = sessionStorage.getItem('gst_auth');
    return auth ? JSON.parse(auth) : null;
  };

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) return;

    window.api.company
      .list(user.id)
      .then((res) => {
        if (res.ok) {
          const list = res.companies || [];
          setCompanies(list);

          // Set initial company selection
          const currentSelected = getSelectedCompany();
          if (!currentSelected && list.length > 0) {
            setSelectedCompany(list[0].id);
          } else if (currentSelected && !list.find(c => c.id === currentSelected)) {
            // If stored company doesn't exist anymore, select first available
            setSelectedCompany(list.length > 0 ? list[0].id : null);
          }
        } else {
          setSnackbar({ open: true, message: res.error || 'Failed to load companies', severity: 'error' });
        }
      })
      .catch(() => {
        setSnackbar({ open: true, message: 'Failed to load companies', severity: 'error' });
      });
  }, [getSelectedCompany, setSelectedCompany]);

  useEffect(() => {
    if (!selectedCompanyId) {
      setItems([]);
      return;
    }

    window.api.item
      .list(selectedCompanyId)
      .then((res) => {
        if (res.ok) {
          setItems(res.items || []);
        } else {
          setSnackbar({ open: true, message: res.error || 'Failed to load items', severity: 'error' });
        }
      })
      .catch(() => {
        setSnackbar({ open: true, message: 'Failed to load items', severity: 'error' });
      });
  }, [selectedCompanyId]);

  const handleCompanyChange = (companyId) => {
    setSelectedCompany(companyId);
  };

  const handleOpenAdd = () => {
    if (!selectedCompanyId) {
      setSnackbar({ open: true, message: 'Please select a company first', severity: 'warning' });
      return;
    }
    const addPath = `/items/add?company=${selectedCompanyId}`;
    openTab('add-item', 'Add Item', addPath);
    navigate(addPath);
  };

  const handleOpenEdit = (item) => {
    if (!selectedCompanyId) {
      setSnackbar({ open: true, message: 'Please select a company first', severity: 'warning' });
      return;
    }
    const editPath = `/items/edit/${item.id}?company=${selectedCompanyId}`;
    openTab(`edit-item-${item.id}`, `Edit: ${item.itemName}`, editPath);
    navigate(editPath);
  };

  const handleDeleteConfirm = async () => {
    const id = deleteDialog.item?.id;
    if (!id) return;

    try {
      const res = await window.api.item.delete(selectedCompanyId, id);
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        setSnackbar({ open: true, message: 'Item deleted successfully', severity: 'success' });
      } else {
        setSnackbar({ open: true, message: res.error || 'Failed to delete item', severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Failed to delete item', severity: 'error' });
    } finally {
      setDeleteDialog({ open: false, item: null });
    }
  };

  if (companies.length === 0) {
    return (
      <div className="px-4 md:px-6 py-4 md:py-6">
        <div className="border border-border rounded-xl bg-surface flex flex-col items-center justify-center py-20 px-4">
          <InventoryOutlined sx={{ fontSize: 48, color: 'var(--color-text-disabled)', mb: 1 }} />
          <p className="text-sm font-medium text-text-disabled">No companies available</p>
          <p className="text-xs text-text-disabled mt-0.5">
            Please add a company first from the Companies page
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ItemsView
        items={items}
        companies={companies}
        selectedCompanyId={selectedCompanyId}
        onCompanyChange={handleCompanyChange}
        onAdd={handleOpenAdd}
        onEdit={handleOpenEdit}
        onDelete={(item) => setDeleteDialog({ open: true, item })}
      />

      <ItemsDelete
        open={deleteDialog.open}
        item={deleteDialog.item}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteDialog({ open: false, item: null })}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar({ open: false, message: '', severity: 'success' })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ mb: 2 }}
      >
        <Alert
          onClose={() => setSnackbar({ open: false, message: '', severity: 'success' })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: '8px', fontSize: 13 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Items;
