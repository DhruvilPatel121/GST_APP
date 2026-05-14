import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import { WarningAmberOutlined } from '@mui/icons-material';

const CompaniesDelete = ({ open, company, onConfirm, onClose }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: { borderRadius: '12px', border: '1px solid var(--color-border)' },
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', pt: 4, pb: 1 }}>
        <div className="flex justify-center mb-3">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
            <WarningAmberOutlined sx={{ color: 'var(--color-danger)', fontSize: 28 }} />
          </div>
        </div>
        <p className="text-base font-semibold text-text-primary">Delete Company?</p>
      </DialogTitle>
      <DialogContent sx={{ textAlign: 'center', pb: 2 }}>
        <p className="text-sm text-text-secondary">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-text-primary">
            "{company?.companyName}"
          </span>?
        </p>
        <p className="text-xs text-text-disabled mt-1">This action cannot be undone.</p>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button
          onClick={onClose}
          sx={{
            textTransform: 'none',
            color: 'var(--color-text-secondary)',
            fontSize: 13,
            fontWeight: 500,
            '&:hover': { bgcolor: 'var(--color-surface-hover)' },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          disableElevation
          sx={{
            textTransform: 'none',
            bgcolor: 'var(--color-danger)',
            fontSize: 13,
            fontWeight: 600,
            borderRadius: '8px',
            px: 3,
            '&:hover': { bgcolor: '#DC2626' },
          }}
        >
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CompaniesDelete;