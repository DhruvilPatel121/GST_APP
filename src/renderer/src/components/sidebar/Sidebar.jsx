import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  IconButton,
  Collapse,
} from '@mui/material';
import {
  DashboardOutlined,
  PeopleOutlined,
  BusinessOutlined,
  Inventory2Outlined,
  AccountBalanceOutlined,
  MenuOutlined,
  AddOutlined,
  FormatListBulletedOutlined,
  ChevronRightOutlined,
  ExpandMoreOutlined,
} from '@mui/icons-material';
import useTabStore from '../../store/useTabStore';

const navItems = [
  {
    icon: <DashboardOutlined />,
    label: 'Dashboard',
    id: 'dashboard',
    route: '/dashboard',
    enabled: true,
    subItems: null,
  },
  {
    icon: <PeopleOutlined />,
    label: 'Users',
    id: 'users',
    route: null,
    enabled: false,
    subItems: null,
  },
  {
    icon: <BusinessOutlined />,
    label: 'Companies',
    id: 'companies',
    route: null,
    enabled: true,
    subItems: [
      { label: 'Add Company', id: 'add-company', route: '/companies/add', icon: <AddOutlined sx={{ fontSize: 18 }} /> },
      { label: 'View Companies', id: 'view-companies', route: '/companies', icon: <FormatListBulletedOutlined sx={{ fontSize: 18 }} /> },
    ],
  },
  {
    icon: <Inventory2Outlined />,
    label: 'Items',
    id: 'items',
    route: null,
    enabled: true,
    subItems: [
      { label: 'Add Item', id: 'add-item', route: '/items/add', icon: <AddOutlined sx={{ fontSize: 18 }} /> },
      { label: 'View Items', id: 'view-items', route: '/items', icon: <FormatListBulletedOutlined sx={{ fontSize: 18 }} /> },
    ],
  },
  {
    icon: <AccountBalanceOutlined />,
    label: 'Ledgers',
    id: 'ledgers',
    route: null,
    enabled: false,
    subItems: null,
  },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const { openTab, activeTab } = useTabStore();

  const [isCollapsed, setIsCollapsed] = useState(() => {
    const stored = localStorage.getItem('sidebar_collapsed');
    return stored ? JSON.parse(stored) : false;
  });

  const [expandedMenus, setExpandedMenus] = useState({});

  const handleToggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebar_collapsed', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleToggleSubmenu = (id) => {
    setExpandedMenus((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleNavigation = useCallback(
    (id, label, route) => {
      openTab(id, label, route);
      navigate(route);
    },
    [openTab, navigate]
  );

  return (
    <aside
      className="flex flex-col bg-surface border-r border-border flex-shrink-0 transition-all duration-200"
      style={{ width: isCollapsed ? 72 : 260 }}
    >
      {/* logo */}
      <div
        className={`flex items-center h-14 border-b border-border px-3 gap-2 flex-shrink-0 ${
          isCollapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-[10px] flex items-center justify-center flex-shrink-0">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <div>
              <p className="text-base font-semibold text-text-primary leading-tight">
                GST Desktop App
              </p>
              {/* <p className="text-[11px] text-text-secondary leading-tight">Suite</p> */}
            </div>
          </div>
        )}

        <IconButton
          onClick={handleToggleCollapse}
          size="small"
          sx={{
            color: 'var(--color-text-secondary)',
            flexShrink: 0,
            '&:hover': {
              bgcolor: 'var(--color-surface-hover)',
              color: 'var(--color-text-primary)',
            },
          }}
        >
          <MenuOutlined fontSize="small" />
        </IconButton>
      </div>

      {/* nav items */}
      <List sx={{ flex: 1, py: 1.5, px: 1, overflowY: 'auto' }}>
        {navItems.map((item) => {
          const isActive = activeTab === item.id ||
            (item.subItems && item.subItems.some(s => s.id === activeTab));
          const isExpanded = expandedMenus[item.id];
          const hasSubItems = item.subItems && item.subItems.length > 0;

          const mainButton = (
            <ListItemButton
              key={item.id}
              onClick={() => {
                if (!item.enabled) return;
                if (hasSubItems) {
                  handleToggleSubmenu(item.id);
                } else {
                  handleNavigation(item.id, item.label, item.route);
                }
              }}
              disabled={!item.enabled}
              sx={{
                borderRadius: '8px',
                mb: 0.5,
                minHeight: 44,
                justifyContent: isCollapsed ? 'center' : 'flex-start',
                px: isCollapsed ? 1.5 : 2,
                bgcolor: isActive ? 'var(--color-primary-light)' : 'transparent',
                color: isActive
                ? document.documentElement.classList.contains('dark')
                  ? 'var(--color-primary-active)'
                  : 'var(--color-primary)'
                : item.enabled
                ? 'var(--color-text-secondary)'
                : 'var(--color-text-disabled)',
                opacity: item.enabled ? 1 : 0.6,
                '&:hover': {
                  bgcolor: item.enabled
                    ? isActive
                      ? 'var(--color-primary-light)'
                      : 'var(--color-surface-hover)'
                    : 'transparent',
                },
                '&.Mui-disabled': { opacity: 0.6 },
                transition: 'all 0.15s ease-out',
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: isCollapsed ? 0 : 36,
                  color: 'inherit',
                  justifyContent: 'center',
                }}
              >
                {item.icon}
              </ListItemIcon>

              {!isCollapsed && (
                <>
                  <ListItemText
                    primary={item.label}
                    secondary={!item.enabled ? 'Coming soon' : null}
                    primaryTypographyProps={{
                      fontSize: 14,
                      fontWeight: isActive ? 600 : 500,
                    }}
                    secondaryTypographyProps={{
                      fontSize: 10,
                      color: 'var(--color-text-disabled)',
                      fontStyle: 'italic',
                    }}
                  />
                  {hasSubItems && (
                    isExpanded
                      ? <ExpandMoreOutlined sx={{ fontSize: 18, color: 'var(--color-text-secondary)' }} />
                      : <ChevronRightOutlined sx={{ fontSize: 18, color: 'var(--color-text-secondary)' }} />
                  )}
                </>
              )}
            </ListItemButton>
          );

          return (
            <React.Fragment key={item.id}>
              {isCollapsed && item.enabled ? (
                <Tooltip
                  title={
                    <div>
                      <p className="text-[13px] font-medium">{item.label}</p>
                      {!item.enabled && (
                        <p className="text-[11px] opacity-80 italic">Coming soon</p>
                      )}
                    </div>
                  }
                  placement="right"
                  arrow
                >
                  <span>{mainButton}</span>
                </Tooltip>
              ) : (
                mainButton
              )}

              {/* sub items */}
              {!isCollapsed && hasSubItems && (
                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                  <List sx={{ pl: 2, py: 0 }}>
                    {item.subItems.map((subItem) => {
                      const isSubActive = activeTab === subItem.id;
                      return (
                        <ListItemButton
                          key={subItem.id}
                          onClick={() => handleNavigation(subItem.id, subItem.label, subItem.route)}
                          sx={{
                            borderRadius: '8px',
                            mb: 0.3,
                            minHeight: 38,
                            px: 1.5,
                            bgcolor: isSubActive ? 'var(--color-primary-light)' : 'transparent',
                            color: isSubActive
                            ? document.documentElement.classList.contains('dark')
                              ? 'var(--color-primary-active)'
                              : 'var(--color-primary)'
                            : 'var(--color-text-secondary)',
                            '&:hover': {
                              bgcolor: isSubActive
                                ? 'var(--color-primary-light)'
                                : 'var(--color-surface-hover)',
                            },
                            transition: 'all 0.15s ease-out',
                          }}
                        >
                          <ListItemIcon
                            sx={{
                              minWidth: 30,
                              color: 'inherit',
                            }}
                          >
                            {subItem.icon}
                          </ListItemIcon>
                          <ListItemText
                            primary={subItem.label}
                            primaryTypographyProps={{
                              fontSize: 13,
                              fontWeight: isSubActive ? 600 : 400,
                            }}
                          />
                        </ListItemButton>
                      );
                    })}
                  </List>
                </Collapse>
              )}
            </React.Fragment>
          );
        })}
      </List>
    </aside>
  );
};

export default Sidebar;
