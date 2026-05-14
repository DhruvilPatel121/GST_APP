import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircularProgress } from '@mui/material';

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    sessionStorage.removeItem('gst_auth');
    navigate('/', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center">
      <div className="flex items-center gap-3 text-text-secondary">
        <CircularProgress size={20} sx={{ color: 'var(--color-primary)' }} />
        <span className="text-sm">Signing out...</span>
      </div>
    </div>
  );
};

export default Logout;