import React from 'react';
import { SearchOutlined } from '@mui/icons-material';

const NewTab = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full py-32">
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-surface-hover flex items-center justify-center mb-4">
          <SearchOutlined sx={{ fontSize: 28, color: 'var(--color-text-disabled)' }} />
        </div>
        <h2 className="text-base font-semibold text-text-primary mb-1">
          Open a new page
        </h2>
        <p className="text-sm text-text-secondary">
          Use the sidebar to navigate or search above
        </p>
      </div>
    </div>
  );
};

export default NewTab;