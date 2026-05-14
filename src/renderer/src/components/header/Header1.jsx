// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   Avatar,
//   Divider,
//   Menu,
//   MenuItem,
// } from '@mui/material';
// import {
//   LogoutOutlined,
//   PhoneOutlined,
//   HelpOutlineOutlined,
//   ArrowDropDownOutlined,
//   SearchOutlined,
// } from '@mui/icons-material';

// const Header1 = () => {
//   const navigate = useNavigate();
//   const [user, setUser] = useState(null);
//   const [profileAnchor, setProfileAnchor] = useState(null);

//   useEffect(() => {
//     const authData = sessionStorage.getItem('gst_auth');
//     if (authData) setUser(JSON.parse(authData));
//   }, []);

//   const userInitial = user?.username?.charAt(0)?.toUpperCase() || 'U';

//   const handleSignOut = () => {
//     setProfileAnchor(null);
//     navigate('/logout');
//   };

//   return (
//     <div className="h-14 bg-surface border-b border-border px-6 flex items-center justify-between flex-shrink-0">

//       {/* left: support info */}
//       <div className="flex items-center gap-2">
//         <PhoneOutlined sx={{ fontSize: 18, color: '#10b981' }} />
//         <span className="text-sm text-text-primary">
//           Customer Support: +91 9909552128
//         </span>
//       </div>

//       {/* right: search + help + profile */}
//       <div className="flex items-center gap-4">

//         {/* universal search */}
//         <div className="relative">
//           <SearchOutlined
//             sx={{
//               position: 'absolute',
//               left: 8,
//               top: '50%',
//               transform: 'translateY(-50%)',
//               fontSize: 18,
//               color: 'var(--color-text-disabled)',
//             }}
//           />
//           <input
//             type="text"
//             placeholder="Universal Search (Invoice, Records...)"
//             className="pl-8 pr-3 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-surface text-text-primary placeholder:text-text-disabled w-64"
//           />
//         </div>

//         {/* help button */}
//         <button className="flex items-center gap-1 text-sm text-primary hover:text-primary-dark transition-colors">
//           <HelpOutlineOutlined sx={{ fontSize: 18 }} />
//           <span>Help</span>
//         </button>

//         {/* profile button */}
//         <button
//           onClick={(e) => setProfileAnchor(e.currentTarget)}
//           className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-surface-hover transition-colors"
//         >
//           <Avatar
//             sx={{
//               width: 32,
//               height: 32,
//               bgcolor: 'var(--color-primary)',
//               fontSize: 13,
//               fontWeight: 600,
//             }}
//           >
//             {userInitial}
//           </Avatar>
//           <span className="text-sm font-medium text-text-primary">
//             {user?.username || 'Admin User'}
//           </span>
//           <ArrowDropDownOutlined sx={{ fontSize: 20, color: 'var(--color-text-secondary)' }} />
//         </button>

//         {/* profile dropdown */}
//         <Menu
//           anchorEl={profileAnchor}
//           open={Boolean(profileAnchor)}
//           onClose={() => setProfileAnchor(null)}
//           transformOrigin={{ horizontal: 'right', vertical: 'top' }}
//           anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
//           slotProps={{
//             paper: {
//               sx: {
//                 mt: 1,
//                 borderRadius: '12px',
//                 border: '1px solid var(--color-border)',
//                 boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
//                 minWidth: 200,
//               },
//             },
//           }}
//         >
//           <div className="px-4 py-3">
//             <p className="text-sm font-semibold text-text-primary">
//               {user?.username || 'Admin User'}
//             </p>
//             <p className="text-[11px] text-text-secondary">
//               {user?.email || user?.role || 'Guest'}
//             </p>
//           </div>
//           <Divider sx={{ borderColor: 'var(--color-border)' }} />
//           <MenuItem
//             onClick={handleSignOut}
//             sx={{
//               py: 1.5,
//               px: 2,
//               gap: 1,
//               color: 'var(--color-danger)',
//               fontSize: 13,
//               '&:hover': {
//                 bgcolor: '#FEF2F2',
//               },
//             }}
//           >
//             <LogoutOutlined fontSize="small" />
//             Sign Out
//           </MenuItem>
//         </Menu>
//       </div>
//     </div>
//   );
// };

// export default Header1;


import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Divider,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  LogoutOutlined,
  PhoneOutlined,
  HelpOutlineOutlined,
  ArrowDropDownOutlined,
  SearchOutlined,
  DarkModeOutlined,
  LightModeOutlined,
} from '@mui/icons-material';
import useThemeStore from '../../store/themeStore'; // Adjust path as needed

const Header1 = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profileAnchor, setProfileAnchor] = useState(null);

  // Theme store
  const { theme, toggleTheme, initializeTheme } = useThemeStore();

  useEffect(() => {
    const authData = sessionStorage.getItem('gst_auth');
    if (authData) setUser(JSON.parse(authData));

    // Initialize theme
    initializeTheme();
  }, [initializeTheme]);

  const userInitial = user?.username?.charAt(0)?.toUpperCase() || 'U';

  const handleSignOut = () => {
    setProfileAnchor(null);
    navigate('/logout');
  };

  return (
    <div className="h-14 bg-surface border-b border-border px-6 flex items-center justify-between flex-shrink-0">

      {/* left: support info */}
      <div className="flex items-center gap-2">
        <PhoneOutlined sx={{ fontSize: 18, color: '#10b981' }} />
        <span className="text-sm text-text-primary">
          Customer Support: +91 9909552128
        </span>
      </div>

      {/* right: search + theme toggle + help + profile */}
      <div className="flex items-center gap-4">

        {/* universal search */}
        <div className="relative">
          <SearchOutlined
            sx={{
              position: 'absolute',
              left: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: 18,
              color: 'var(--color-text-disabled)',
            }}
          />
          <input
            type="text"
            placeholder="Universal Search (Invoice, Records...)"
            className="pl-8 pr-3 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-surface text-text-primary placeholder:text-text-disabled w-64"
          />
        </div>

        {/* theme toggle button */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-1 p-2 text-primary hover:text-primary-dark hover:bg-surface-hover rounded-lg transition-all duration-200"
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? (
            <DarkModeOutlined sx={{ fontSize: 18 }} />
          ) : (
            <LightModeOutlined sx={{ fontSize: 18 }} />
          )}
        </button>

        {/* help button */}
        <button className="flex items-center gap-1 text-sm text-primary hover:text-primary-dark transition-colors">
          <HelpOutlineOutlined sx={{ fontSize: 18 }} />
          <span>Help</span>
        </button>

        {/* profile button */}
        <button
          onClick={(e) => setProfileAnchor(e.currentTarget)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-surface-hover transition-colors"
        >
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: 'var(--color-primary)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {userInitial}
          </Avatar>
          <span className="text-sm font-medium text-text-primary">
            {user?.username || 'Admin User'}
          </span>
          <ArrowDropDownOutlined sx={{ fontSize: 20, color: 'var(--color-text-secondary)' }} />
        </button>

        {/* profile dropdown */}
        <Menu
          anchorEl={profileAnchor}
          open={Boolean(profileAnchor)}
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
                bgcolor: 'var(--color-surface)',
              },
            },
          }}
        >
          <div className="px-4 py-3">
            <p className="text-sm font-semibold text-text-primary">
              {user?.username || 'Admin User'}
            </p>
            <p className="text-[11px] text-text-secondary">
              {user?.email || user?.role || 'Guest'}
            </p>
          </div>
          <Divider sx={{ borderColor: 'var(--color-border)' }} />
          <MenuItem
            onClick={handleSignOut}
            sx={{
              py: 1.5,
              px: 2,
              gap: 1,
              color: 'var(--color-danger)',
              fontSize: 13,
              '&:hover': {
                bgcolor: theme === 'dark' ? 'rgba(248, 113, 113, 0.1)' : '#FEF2F2',
              },
            }}
          >
            <LogoutOutlined fontSize="small" />
            Sign Out
          </MenuItem>
        </Menu>
      </div>
    </div>
  );
};

export default Header1;
