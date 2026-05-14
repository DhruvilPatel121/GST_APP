import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Divider,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material';
import { LogoutOutlined } from '@mui/icons-material';
import { getSidebarWidth } from '../sidebar/Sidebar';

const routeTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Welcome to your dashboard' },
  '/companies': { title: 'Companies', subtitle: 'Manage your company profiles' },
  '/items': { title: 'Items', subtitle: 'Manage your inventory items' },
  '/users': { title: 'Users', subtitle: 'Manage user accounts' },
  '/ledgers': { title: 'Ledgers', subtitle: 'View and manage ledgers' },
};

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const stored = localStorage.getItem('sidebar_collapsed');
    return stored ? JSON.parse(stored) : false;
  });

  useEffect(() => {
    const authData = sessionStorage.getItem('gst_auth');
    if (authData) setUser(JSON.parse(authData));
  }, []);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleToggle = (e) => setSidebarCollapsed(e.detail.collapsed);
    window.addEventListener('sidebar-toggle', handleToggle);
    return () => window.removeEventListener('sidebar-toggle', handleToggle);
  }, []);

  useEffect(() => {
    if (windowWidth < 900) setProfileAnchor(null);
  }, [windowWidth]);

  const sidebarWidth = getSidebarWidth(windowWidth, sidebarCollapsed);
  const isMobile = windowWidth < 640;
  const showDesktopProfile = windowWidth >= 900;
  const userInitial = user?.username?.charAt(0)?.toUpperCase() || 'U';

  const currentRoute = routeTitles[location.pathname] || { title: 'Page', subtitle: '' };

  const handleSignOut = () => {
    setProfileAnchor(null);
    navigate('/logout');
  };

  return (
    <div
      className={`transition-all duration-200 px-3 sm:px-4 md:px-6 pt-3 sm:pt-4 md:pt-6
        ${windowWidth < 900 ? 'mt-14' : 'mt-0'}
      `}
      style={{ marginLeft: `${sidebarWidth}px` }}
    >
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          {/* left - avatar + title */}
          <div className="flex items-center gap-2">
            <Avatar
              sx={{
                width: isMobile ? 32 : 40,
                height: isMobile ? 32 : 40,
                bgcolor: 'var(--color-primary)',
                fontSize: isMobile ? 12 : 14,
                fontWeight: 600,
              }}
            >
              {userInitial}
            </Avatar>
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-text-primary leading-tight">
                {currentRoute.title}
              </h1>
              <p className="text-[11px] text-text-secondary">
                {currentRoute.subtitle}
              </p>
            </div>
          </div>

          {/* right - profile button */}
          {showDesktopProfile && (
            <IconButton
              onClick={(e) => setProfileAnchor(e.currentTarget)}
              size="small"
              sx={{
                p: 0.5,
                border: '2px solid var(--color-border)',
                transition: 'all 0.15s ease-out',
                '&:hover': { borderColor: 'var(--color-accent)' },
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: 'var(--color-primary)',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {userInitial}
              </Avatar>
            </IconButton>
          )}
        </div>

        <Divider sx={{ borderColor: 'var(--color-border)' }} />
      </div>

      {/* Profile Dropdown */}
      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor) && showDesktopProfile}
        onClose={() => setProfileAnchor(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              borderRadius: '12px',
              border: '1px solid var(--color-border)',
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
              minWidth: 200,
            },
          },
        }}
      >
        <div className="px-4 py-2">
          <p className="text-sm font-semibold text-text-primary">
            {user?.username || 'User'}
          </p>
          <p className="text-[11px] text-text-secondary">
            {user?.role || 'Guest'}
          </p>
        </div>
        <Divider sx={{ borderColor: 'var(--color-border)' }} />
        <MenuItem
          onClick={handleSignOut}
          sx={{
            py: 1,
            px: 2,
            gap: 1,
            color: 'var(--color-text-secondary)',
            fontSize: 13,
            '&:hover': {
              bgcolor: '#FEF2F2',
              color: 'var(--color-danger)',
            },
          }}
        >
          <LogoutOutlined fontSize="small" />
          Sign Out
        </MenuItem>
      </Menu>
    </div>
  );
};

export default Header;