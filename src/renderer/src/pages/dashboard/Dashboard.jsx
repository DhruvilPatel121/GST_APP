import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardActionArea, CardContent } from '@mui/material';
import {
  PeopleOutlined,
  BusinessOutlined,
  Inventory2Outlined,
  AccountBalanceOutlined,
} from '@mui/icons-material';
import useTabStore from '../../store/useTabStore';

const moduleTiles = [
  {
    icon: <PeopleOutlined sx={{ fontSize: 40 }} />,
    title: 'Users',
    description: 'Manage user accounts and permissions',
    id: 'users',
    route: null,
    enabled: false,
  },
  {
    icon: <BusinessOutlined sx={{ fontSize: 40 }} />,
    title: 'Companies',
    description: 'Manage company profiles and settings',
    id: 'companies',
    route: '/companies',
    enabled: true,
  },
  {
    icon: <Inventory2Outlined sx={{ fontSize: 40 }} />,
    title: 'Items',
    description: 'Manage your inventory items',
    id: 'items',
    route: '/items',
    enabled: true,
  },
  {
    icon: <AccountBalanceOutlined sx={{ fontSize: 40 }} />,
    title: 'Ledgers',
    description: 'View and manage financial ledgers',
    id: 'ledgers',
    route: null,
    enabled: false,
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const { openTab } = useTabStore();

  const handleTileClick = (tile) => {
    if (tile.enabled && tile.route) {
      openTab(tile.id, tile.title, tile.route);
      navigate(tile.route);
    }
  };

  return (
    <div className="px-4 md:px-6 py-4 md:py-6">
      <h2 className="text-base font-semibold text-text-primary mb-4">Modules</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {moduleTiles.map((tile) => (
          <Card
            key={tile.title}
            elevation={0}
            sx={{
              border: '1px solid var(--color-border)',
              borderRadius: '12px',
              bgcolor: 'var(--color-surface)',
              opacity: tile.enabled ? 1 : 0.65,
              transition: 'all 0.2s ease-out',
              '&:hover': tile.enabled
                ? {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    borderColor: 'var(--color-accent)',
                  }
                : {},
            }}
          >
            <CardActionArea
              onClick={() => handleTileClick(tile)}
              disabled={!tile.enabled}
              sx={{
                height: '100%',
                cursor: tile.enabled ? 'pointer' : 'not-allowed',
                '&.Mui-disabled': { opacity: 1 },
              }}
            >
              <CardContent sx={{ py: 3, px: 2.5 }}>
                <div className="flex flex-col items-center text-center">
                  <div
                    className={`mb-2 ${
                      tile.enabled ? 'text-primary' : 'text-text-disabled'
                    }`}
                  >
                    {tile.icon}
                  </div>
                  <p
                    className={`text-base font-semibold mb-0.5 ${
                      tile.enabled ? 'text-text-primary' : 'text-text-disabled'
                    }`}
                  >
                    {tile.title}
                  </p>
                  <p
                    className={`text-xs leading-relaxed ${
                      tile.enabled ? 'text-text-secondary' : 'text-text-disabled'
                    }`}
                  >
                    {tile.description}
                  </p>
                  {!tile.enabled && (
                    <div className="mt-2 px-2 py-0.5 bg-surface-hover rounded-full">
                      <p className="text-[10px] text-text-disabled font-medium italic">
                        Coming soon
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;