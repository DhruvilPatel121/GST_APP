import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import { WarningAmberOutlined } from '@mui/icons-material';

const UnsavedChangesDialog = ({ open, onDiscard, onKeepEditing }) => {
  return (
    <Dialog
      open={open}
      onClose={onKeepEditing}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '12px',
          border: '1px solid var(--color-border)',
        },
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', pt: 4, pb: 1 }}>
        <div className="flex justify-center mb-3">
          <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center">
            <WarningAmberOutlined sx={{ color: '#F59E0B', fontSize: 28 }} />
          </div>
        </div>
        <p className="text-base font-semibold text-text-primary">
          Unsaved Changes
        </p>
      </DialogTitle>

      <DialogContent sx={{ textAlign: 'center', pb: 2 }}>
        <p className="text-sm text-text-secondary">
          You have unsaved changes in this tab.
        </p>
        <p className="text-xs text-text-disabled mt-1">
          If you close it now, your changes will be lost.
        </p>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button
          onClick={onKeepEditing}
          sx={{
            textTransform: 'none',
            color: 'var(--color-text-secondary)',
            fontSize: 13,
            fontWeight: 500,
            borderRadius: '8px',
            px: 2,
            '&:hover': { bgcolor: 'var(--color-surface-hover)' },
          }}
        >
          Keep Editing
        </Button>
        <Button
          onClick={onDiscard}
          variant="contained"
          disableElevation
          sx={{
            textTransform: 'none',
            bgcolor: '#F59E0B',
            fontSize: 13,
            fontWeight: 600,
            borderRadius: '8px',
            px: 3,
            '&:hover': { bgcolor: '#D97706' },
          }}
        >
          Discard & Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UnsavedChangesDialog;
