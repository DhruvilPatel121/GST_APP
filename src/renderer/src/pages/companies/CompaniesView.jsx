import React, { useState, useEffect } from 'react';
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
  BusinessOutlined,
  SearchOutlined,
  AddOutlined,
} from '@mui/icons-material';

const CompaniesView = ({ companies, onAdd, onEdit, onDelete }) => {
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

  const filteredCompanies = companies.filter((c) =>
    c.companyName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedCompanies = filteredCompanies.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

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
            <BusinessOutlined sx={{ fontSize: 20, color: 'var(--color-primary)' }} />
            <h2 className="text-sm sm:text-base font-semibold text-text-primary">
              Company List
            </h2>
            <span className="text-[11px] text-text-disabled bg-surface-alt px-2 py-0.5 rounded-full">
              {filteredCompanies.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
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
              {isMobile ? 'Add' : 'Add Company'}
            </Button>
          </div>
        </div>

        <Divider sx={{ borderColor: 'var(--color-border)' }} />

        {/* content */}
        {filteredCompanies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <BusinessOutlined sx={{ fontSize: 48, color: 'var(--color-text-disabled)', mb: 1 }} />
            <p className="text-sm font-medium text-text-disabled">
              {searchTerm ? 'No companies match your search' : 'No companies added yet'}
            </p>
            <p className="text-xs text-text-disabled mt-0.5">
              {searchTerm ? 'Try a different search term' : 'Click "Add Company" to get started'}
            </p>
          </div>
        ) : (
          <>
            {!isMobile ? (
              /* desktop table */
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
                    minWidth: '1200px',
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

                      {/* sticky col 2 — company name */}
                      <th
                        style={{ ...stickyCol2HeaderStyle, minWidth: 220 }}
                        className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap"
                      >
                        Company Name
                      </th>

                      {/* scrollable columns */}
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 180 }}>
                        GSTIN
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 130 }}>
                        City
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 160 }}>
                        State
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 200 }}>
                        Email
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 140 }}>
                        Mobile
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 160 }}>
                        Registration
                      </th>
                      <th className="text-left text-xs font-semibold text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 130 }}>
                        PAN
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
                    {paginatedCompanies.map((company, index) => (
                      <tr
                        key={company.id}
                        className="border-t border-border group"
                        style={{ transition: 'background 0.1s' }}
                        onMouseEnter={(e) => {
                          e.currentTarget.querySelectorAll('td[data-sticky]').forEach(
                            (td) => (td.style.backgroundColor = 'var(--color-surface-hover)')
                          );
                          e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.querySelectorAll('td[data-sticky]').forEach(
                            (td) => (td.style.backgroundColor = 'var(--color-surface)')
                          );
                          e.currentTarget.style.backgroundColor = '';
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

                        {/* sticky col 2 — company name */}
                        <td
                          data-sticky="true"
                          style={{ ...stickyCol2Style, minWidth: 220 }}
                          className="px-6 py-3 whitespace-nowrap"
                        >
                          <div className="flex items-center gap-3">
                            {company.logo ? (
                              <img
                                src={company.logo}
                                alt="Logo"
                                style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                              />
                            ) : (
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
                                <BusinessOutlined sx={{ fontSize: 14, color: 'var(--color-text-disabled)' }} />
                              </div>
                            )}
                            {/* clickable company name */}
                            <span
                              onClick={() => onEdit(company)}
                              className="text-sm font-medium text-primary cursor-pointer hover:underline transition-colors duration-150"
                            >
                              {company.companyName}
                            </span>
                          </div>
                        </td>

                        {/* scrollable columns */}
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap font-mono" style={{ minWidth: 180 }}>
                          {company.gstin || '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 130 }}>
                          {company.city || '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 160 }}>
                          {company.state || '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 200 }}>
                          {company.email || '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 140 }}>
                          {company.mobilePhone || '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap" style={{ minWidth: 160 }}>
                          {company.registrationType || '—'}
                        </td>
                        <td className="text-sm text-text-secondary px-6 py-3 whitespace-nowrap font-mono" style={{ minWidth: 130 }}>
                          {company.pan || '—'}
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
                                onClick={() => onEdit(company)}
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
                                onClick={() => onDelete(company)}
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
              /* mobile cards */
              <div className="p-3 flex flex-col gap-3">
                {paginatedCompanies.map((company, index) => (
                  <div key={company.id} className="border border-border rounded-lg p-3 bg-surface-alt">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {company.logo ? (
                          <img src={company.logo} alt="Logo" className="w-8 h-8 rounded object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded bg-surface-hover flex items-center justify-center">
                            <BusinessOutlined sx={{ fontSize: 16, color: 'var(--color-text-disabled)' }} />
                          </div>
                        )}
                        <div>
                          {/* clickable company name mobile */}
                          <p
                            onClick={() => onEdit(company)}
                            className="text-sm font-semibold text-primary cursor-pointer hover:underline transition-colors duration-150"
                          >
                            {company.companyName}
                          </p>
                          <p className="text-xs text-text-disabled">{company.city || '—'}</p>
                        </div>
                      </div>
                      <span className="text-[11px] text-text-disabled bg-surface-hover px-1.5 py-0.5 rounded">
                        {page * rowsPerPage + index + 1}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-3 pl-10">
                      <div>
                        <p className="text-[11px] text-text-disabled">GSTIN</p>
                        <p className="text-xs font-medium text-text-primary font-mono">{company.gstin || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-text-disabled">State</p>
                        <p className="text-xs font-medium text-text-primary">{company.state || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-text-disabled">Email</p>
                        <p className="text-xs font-medium text-text-primary">{company.email || '—'}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-text-disabled">Mobile</p>
                        <p className="text-xs font-medium text-text-primary">{company.mobilePhone || '—'}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-1 border-t border-border pt-2">
                      <IconButton
                        onClick={() => onEdit(company)}
                        size="small"
                        sx={{ color: 'var(--color-primary)', '&:hover': { bgcolor: 'var(--color-primary-light)' } }}
                      >
                        <EditOutlined sx={{ fontSize: 16 }} />
                      </IconButton>
                      <IconButton
                        onClick={() => onDelete(company)}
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
              count={filteredCompanies.length}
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

export default CompaniesView;
