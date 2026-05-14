import React, { useState, useEffect, useMemo } from 'react';
import {
  Divider,
  IconButton,
  Button,
  TablePagination,
  Tooltip,
} from '@mui/material';
import {
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  AddOutlined,
  InventoryOutlined,
} from '@mui/icons-material';

const ItemsView = ({ items, companies, selectedCompanyId, onCompanyChange, onAdd, onEdit, onDelete }) => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 640;

  const filteredItems = useMemo(() => {
    if (!searchTerm.trim()) return items;
    const q = searchTerm.toLowerCase();
    return items.filter(
      (item) =>
        item.itemName?.toLowerCase().includes(q) ||
        item.aliasSku?.toLowerCase().includes(q) ||
        item.hsnCode?.includes(q)
    );
  }, [items, searchTerm]);

  const paginatedItems = useMemo(() => {
    return filteredItems.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredItems, page, rowsPerPage]);

  /* sticky style objects */
  const stickyCol1Style = {
    position: 'sticky',
    left: 0,
    zIndex: 10,
    backgroundColor: 'var(--color-surface)',
  };

  const stickyCol1HeaderStyle = {
    position: 'sticky',
    left: 0,
    zIndex: 20,
    backgroundColor: 'var(--color-surface-alt)',
  };

  const stickyCol2Style = {
    position: 'sticky',
    left: '60px',
    zIndex: 10,
    backgroundColor: 'var(--color-surface)',
    boxShadow: '4px 0 6px -2px rgba(0,0,0,0.06)',
  };

  const stickyCol2HeaderStyle = {
    position: 'sticky',
    left: '60px',
    zIndex: 20,
    backgroundColor: 'var(--color-surface-alt)',
    boxShadow: '4px 0 6px -2px rgba(0,0,0,0.06)',
  };

  const stickyRightStyle = {
    position: 'sticky',
    right: 0,
    zIndex: 10,
    backgroundColor: 'var(--color-surface)',
    boxShadow: '-4px 0 6px -2px rgba(0,0,0,0.06)',
  };

  const stickyRightHeaderStyle = {
    position: 'sticky',
    right: 0,
    zIndex: 20,
    backgroundColor: 'var(--color-surface-alt)',
    boxShadow: '-4px 0 6px -2px rgba(0,0,0,0.06)',
  };

  return (
    <div className="px-4 md:px-6 py-4 md:py-6">
      <div className="border border-border rounded-xl bg-surface">

        {/* header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:px-6">
          <div className="flex items-center gap-2">
            <InventoryOutlined sx={{ fontSize: 20, color: 'var(--color-primary)' }} />
            <h2 className="text-sm sm:text-base font-semibold text-text-primary">Items</h2>
            <span className="text-[11px] text-text-disabled bg-surface-alt px-2 py-0.5 rounded-full">
              {filteredItems.length}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <select
              value={selectedCompanyId}
              onChange={(e) => onCompanyChange(e.target.value)}
              className="w-full sm:w-48 px-3 py-1.5 text-sm rounded-lg border border-border bg-surface text-text-primary outline-none cursor-pointer focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-150 appearance-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394A3B8' d='M2.5 4.5L6 8l3.5-3.5'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 10px center',
                paddingRight: '28px',
              }}
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.companyName}</option>
              ))}
            </select>
            <div className="relative flex-1 sm:flex-none">
              <SearchOutlined
                sx={{
                  fontSize: 18,
                  color: 'var(--color-text-disabled)',
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setPage(0); }}
                placeholder="Search..."
                className="w-full sm:w-44 pl-9 pr-3 py-1.5 text-sm rounded-lg border border-border bg-surface text-text-primary placeholder:text-text-disabled outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-150"
              />
            </div>
            <Button
              onClick={onAdd}
              variant="contained"
              disableElevation
              startIcon={<AddOutlined sx={{ fontSize: 18 }} />}
              sx={{
                textTransform: 'none',
                bgcolor: 'var(--color-primary)',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: 13,
                px: 2,
                py: 0.8,
                minWidth: 'auto',
                '&:hover': { bgcolor: 'var(--color-primary-dark)' },
              }}
            >
              {isMobile ? 'Add' : 'Add Item'}
            </Button>
          </div>
        </div>

        <Divider sx={{ borderColor: 'var(--color-border)' }} />

        {/* content */}
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <InventoryOutlined sx={{ fontSize: 48, color: 'var(--color-text-disabled)', mb: 1 }} />
            <p className="text-sm font-medium text-text-disabled">
              {searchTerm ? 'No items match your search' : 'No items added yet'}
            </p>
            <p className="text-xs text-text-disabled mt-0.5">
              {searchTerm ? 'Try a different search term' : 'Click "Add Item" to get started'}
            </p>
          </div>
        ) : (
          <>
            {!isMobile ? (
              /*  desktop table  */
              <div
                style={{
                  overflowX: 'auto',
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#cbd5e1 #f1f5f9',
                }}
              >
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    minWidth: '1680px',
                  }}
                >
                  <thead>
                    <tr style={{ backgroundColor: 'var(--color-surface-alt)' }}>

                      {/* sticky col 1 — # */}
                      <th
                        style={{ ...stickyCol1HeaderStyle, minWidth: 60, width: 60 }}
                        className="text-left text-xs font-semibold text-text-secondary px-4 py-3 whitespace-nowrap"
                      >
                        #
                      </th>

                      {/* sticky col 2 — item name */}
                      <th
                        style={{ ...stickyCol2HeaderStyle, minWidth: 220 }}
                        className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap"
                      >
                        Item Name
                      </th>

                      {/* scrollable columns */}
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 160 }}>
                        SKU / Alias
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 140 }}>
                        HSN Code
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 110 }}>
                        UOM
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 100 }}>
                        GST Rate
                      </th>
                      <th className="text-right text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 140 }}>
                        Sales Price
                      </th>
                      <th className="text-right text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 150 }}>
                        Purchase Price
                      </th>
                      <th className="text-right text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 140 }}>
                        Opening Qty
                      </th>
                      <th className="text-right text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 150 }}>
                        Opening Value
                      </th>
                      <th className="text-right text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 150 }}>
                        Low Stock Alert
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 200 }}>
                        Description
                      </th>

                      {/* sticky right — actions */}
                      <th
                        style={{ ...stickyRightHeaderStyle, minWidth: 100 }}
                        className="text-center text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedItems.map((item, index) => (
                      <tr
                        key={item.id}
                        className="border-t border-border"
                        style={{ transition: 'background 0.1s' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
                          e.currentTarget.querySelectorAll('td[data-sticky]').forEach(
                            (td) => (td.style.backgroundColor = 'var(--color-surface-hover)')
                          );
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '';
                          e.currentTarget.querySelectorAll('td[data-sticky]').forEach(
                            (td) => (td.style.backgroundColor = 'var(--color-surface)')
                          );
                        }}
                      >
                        {/* sticky col 1 — # */}
                        <td
                          data-sticky="true"
                          style={{ ...stickyCol1Style, minWidth: 60, width: 60 }}
                          className="text-sm text-text-secondary px-4 py-3 whitespace-nowrap"
                        >
                          {page * rowsPerPage + index + 1}
                        </td>

                        {/* sticky col 2 — item name */}
                        <td
                          data-sticky="true"
                          style={{ ...stickyCol2Style, minWidth: 220 }}
                          className="px-6 py-3 whitespace-nowrap"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: 6,
                                backgroundColor: 'var(--color-surface-alt)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <InventoryOutlined sx={{ fontSize: 14, color: 'var(--color-text-disabled)' }} />
                            </div>
                            {/* clickable item name */}
                            <span
                              onClick={() => onEdit(item)}
                              className="text-sm font-medium text-primary cursor-pointer hover:underline transition-colors duration-150"
                            >
                              {item.itemName}
                            </span>
                          </div>
                        </td>

                        {/* scrollable columns */}
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 160 }}>
                          {item.aliasSku || '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap font-mono" style={{ minWidth: 140 }}>
                          {item.hsnCode || '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 110 }}>
                          {item.uom || '—'}
                        </td>
                        <td className="px-6 py-3 whitespace-nowrap" style={{ minWidth: 100 }}>
                          <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded">
                            {item.gstRate}%
                          </span>
                        </td>
                        <td className="text-sm font-medium text-text-primary px-6 py-3 whitespace-nowrap text-right font-mono" style={{ minWidth: 140 }}>
                          ₹{Number(item.salesPrice || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap text-right font-mono" style={{ minWidth: 150 }}>
                          {item.purchasePrice != null ? `₹${Number(item.purchasePrice).toLocaleString('en-IN')}` : '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap text-right" style={{ minWidth: 140 }}>
                          {item.openingQuantity != null ? `${item.openingQuantity} ${item.uom}` : '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap text-right font-mono" style={{ minWidth: 150 }}>
                          {item.openingValue != null ? `₹${Number(item.openingValue).toLocaleString('en-IN')}` : '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap text-right" style={{ minWidth: 150 }}>
                          {item.lowStockAlert != null ? item.lowStockAlert : '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 200 }}>
                          <span
                            style={{
                              display: 'block',
                              maxWidth: 200,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            title={item.description}
                          >
                            {item.description || '—'}
                          </span>
                        </td>

                        {/* sticky right — actions */}
                        <td
                          data-sticky="true"
                          style={{ ...stickyRightStyle, minWidth: 100 }}
                          className="px-6 py-3 whitespace-nowrap"
                        >
                          <div className="flex items-center justify-center gap-1">
                            <Tooltip title="Edit" arrow>
                              <IconButton
                                onClick={() => onEdit(item)}
                                size="small"
                                sx={{
                                  color: 'var(--color-primary)',
                                  '&:hover': { bgcolor: 'var(--color-primary-light)' },
                                }}
                              >
                                <EditOutlined sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete" arrow>
                              <IconButton
                                onClick={() => onDelete(item)}
                                size="small"
                                sx={{
                                  color: 'var(--color-text-disabled)',
                                  '&:hover': { bgcolor: '#FEF2F2', color: 'var(--color-danger)' },
                                }}
                              >
                                <DeleteOutlined sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              /*  mobile cards  */
              <div className="p-3 flex flex-col gap-3">
                {paginatedItems.map((item, index) => (
                  <div key={item.id} className="border border-border rounded-lg p-3 bg-surface-alt">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs text-text-disabled bg-surface-hover px-1.5 py-0.5 rounded">
                            {page * rowsPerPage + index + 1}
                          </span>
                          {/* clickable item name mobile */}
                          <p
                            onClick={() => onEdit(item)}
                            className="text-sm font-semibold text-primary cursor-pointer hover:underline transition-colors duration-150 truncate"
                          >
                            {item.itemName}
                          </p>
                        </div>
                        {item.aliasSku && (
                          <p className="text-xs text-text-disabled ml-7">SKU: {item.aliasSku}</p>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded shrink-0">
                        {item.gstRate}% GST
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-3 ml-7">
                      <div>
                        <p className="text-[11px] text-text-disabled">HSN Code</p>
                        <p className="text-xs font-medium text-text-primary font-mono">{item.hsnCode || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-text-disabled">UOM</p>
                        <p className="text-xs font-medium text-text-primary">{item.uom || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-text-disabled">Opening Qty</p>
                        <p className="text-xs font-medium text-text-primary">
                          {item.openingQuantity != null ? `${item.openingQuantity} ${item.uom}` : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-text-disabled">Sales Price</p>
                        <p className="text-xs font-semibold text-text-primary font-mono">
                          ₹{Number(item.salesPrice || 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-text-disabled">Purchase Price</p>
                        <p className="text-xs font-medium text-text-primary font-mono">
                          {item.purchasePrice != null ? `₹${Number(item.purchasePrice).toLocaleString('en-IN')}` : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-text-disabled">Opening Value</p>
                        <p className="text-xs font-medium text-text-primary font-mono">
                          {item.openingValue != null ? `₹${Number(item.openingValue).toLocaleString('en-IN')}` : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-text-disabled">Low Stock Alert</p>
                        <p className="text-xs font-medium text-text-primary">
                          {item.lowStockAlert != null ? item.lowStockAlert : '—'}
                        </p>
                      </div>
                      {item.description && (
                        <div className="col-span-2">
                          <p className="text-[11px] text-text-disabled">Description</p>
                          <p className="text-xs font-medium text-text-primary">{item.description}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-end gap-1 border-t border-border pt-2">
                      <IconButton
                        onClick={() => onEdit(item)}
                        size="small"
                        sx={{ color: 'var(--color-primary)', '&:hover': { bgcolor: 'var(--color-primary-light)' } }}
                      >
                        <EditOutlined sx={{ fontSize: 16 }} />
                      </IconButton>
                      <IconButton
                        onClick={() => onDelete(item)}
                        size="small"
                        sx={{ color: 'var(--color-text-disabled)', '&:hover': { bgcolor: '#FEF2F2', color: 'var(--color-danger)' } }}
                      >
                        <DeleteOutlined sx={{ fontSize: 16 }} />
                      </IconButton>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* pagination */}
            <TablePagination
              component="div"
              count={filteredItems.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25]}
              sx={{
                borderTop: '1px solid var(--color-border)',
                '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                  fontSize: 12,
                  color: 'var(--color-text-secondary)',
                },
                '.MuiTablePagination-select': { fontSize: 12 },
              }}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ItemsView;
