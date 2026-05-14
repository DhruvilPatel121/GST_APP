import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconButton, Tooltip } from '@mui/material';
import {
  CloseOutlined,
  DashboardOutlined,
  BusinessOutlined,
  Inventory2Outlined,
  AddBusinessOutlined,
  AddBoxOutlined,
  AddOutlined,
} from '@mui/icons-material';
import useTabStore from '../../store/useTabStore';
import useFormDirtyStore from '../../store/useFormDirtyStore';
import UnsavedChangesDialog from '../common/UnsavedChangesDialog';

const tabIcons = {
  'dashboard': <DashboardOutlined sx={{ fontSize: 16 }} />,
  'view-companies': <BusinessOutlined sx={{ fontSize: 16 }} />,
  'add-company': <AddBusinessOutlined sx={{ fontSize: 16 }} />,
  'view-items': <Inventory2Outlined sx={{ fontSize: 16 }} />,
  'add-item': <AddBoxOutlined sx={{ fontSize: 16 }} />,
};

const Header2 = () => {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  const {
    tabs,
    activeTab,
    switchTab,
    closeTab,
    openNewTab,
    requestCloseTab,
    cancelClose,
    pendingCloseTabId,
  } = useTabStore();

  const { isDirty, markClean } = useFormDirtyStore();

  const handleSwitch = (id) => {
    const path = switchTab(id);
    if (path) navigate(path);
  };

  const handleClose = (id) => {
    const dirty = isDirty(id);
    const path = requestCloseTab(id, dirty);
    if (path) navigate(path);
  };

  const handleDiscard = () => {
    if (!pendingCloseTabId) return;
    markClean(pendingCloseTabId);
    const path = closeTab(pendingCloseTabId);
    if (path) navigate(path);
  };

  const handleKeepEditing = () => {
    cancelClose();
  };

  const handleNewTab = () => {
    openNewTab();
    navigate('/newtab');
  };

  const handleWheel = (e) => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  };

  return (
    <>
      <style>
        {`
          .tabs-scroll::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>

      <div className="bg-surface border-b border-border flex items-center flex-shrink-0">
        <div
          ref={scrollRef}
          onWheel={handleWheel}
          className="tabs-scroll flex items-center overflow-x-auto flex-1"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          {tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => handleSwitch(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 cursor-pointer border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-primary text-primary bg-primary/5'
                  : 'border-transparent text-text-secondary hover:bg-surface-hover'
              }`}
            >
              {tabIcons[tab.id] || null}
              <span className="text-sm font-medium">{tab.title}</span>
              {tab.closeable && (
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClose(tab.id);
                  }}
                  sx={{
                    p: 0.3,
                    ml: 0.5,
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.08)' },
                  }}
                >
                  <CloseOutlined sx={{ fontSize: 14 }} />
                </IconButton>
              )}
            </div>
          ))}

          <Tooltip title="New Tab" arrow placement="bottom">
            <IconButton
              onClick={handleNewTab}
              size="small"
              sx={{
                ml: 0.5,
                color: 'var(--color-text-secondary)',
                '&:hover': {
                  bgcolor: 'var(--color-surface-hover)',
                  color: 'var(--color-text-primary)',
                },
              }}
            >
              <AddOutlined sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      <UnsavedChangesDialog
        open={!!pendingCloseTabId}
        onDiscard={handleDiscard}
        onKeepEditing={handleKeepEditing}
      />
    </>
  );
};

export default Header2;
