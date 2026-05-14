import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CompaniesView from './CompaniesView';
import CompaniesDelete from './CompaniesDelete';
import { Snackbar, Alert } from '@mui/material';
import useTabStore from '../../store/useTabStore';

const Companies = () => {
  const navigate = useNavigate();
  const { openTab } = useTabStore();

  const [companies, setCompanies] = useState([]);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, company: null });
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
          setCompanies(res.companies || []);
        } else {
          setSnackbar({ open: true, message: res.error || 'Failed to load companies', severity: 'error' });
        }
      })
      .catch(() => {
        setSnackbar({ open: true, message: 'Failed to load companies', severity: 'error' });
      });
  }, []);

  const handleOpenAdd = () => {
    openTab('add-company', 'Add Company', '/companies/add');
    navigate('/companies/add');
  };

  const handleOpenEdit = (company) => {
    openTab(`edit-company-${company.id}`, `Edit: ${company.companyName}`, `/companies/edit/${company.id}`);
    navigate(`/companies/edit/${company.id}`);
  };

  const handleDeleteConfirm = async () => {
    const user = getCurrentUser();
    if (!user) return;

    const id = deleteDialog.company?.id;
    if (!id) return;

    try {
      const res = await window.api.company.delete(user.id, id);
      if (res.ok) {
        setCompanies((prev) => prev.filter((c) => c.id !== id));
        setSnackbar({ open: true, message: 'Company deleted successfully', severity: 'success' });
      } else {
        setSnackbar({ open: true, message: res.error || 'Failed to delete company', severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Failed to delete company', severity: 'error' });
    } finally {
      setDeleteDialog({ open: false, company: null });
    }
  };

  return (
    <>
      <CompaniesView
        companies={companies}
        onAdd={handleOpenAdd}
        onEdit={handleOpenEdit}
        onDelete={(company) => setDeleteDialog({ open: true, company })}
      />

      <CompaniesDelete
        open={deleteDialog.open}
        company={deleteDialog.company}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteDialog({ open: false, company: null })}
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

export default Companies;
