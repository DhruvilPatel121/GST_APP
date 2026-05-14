import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Divider, Button, Snackbar, Alert } from '@mui/material';
import { InventoryOutlined } from '@mui/icons-material';
import useTabStore from '../../store/useTabStore';
import useFormDirtyStore from '../../store/useFormDirtyStore';
import useCompanyStore from '../../store/useCompanyStore';

const UOM_OPTIONS = [
  { code: 'NOS', label: 'Numbers' },
  { code: 'PCS', label: 'Pieces' },
  { code: 'KGS', label: 'Kilograms' },
  { code: 'GMS', label: 'Grams' },
  { code: 'MTR', label: 'Meters' },
  { code: 'LTR', label: 'Litres' },
  { code: 'BOX', label: 'Box' },
  { code: 'CTN', label: 'Cartons' },
  { code: 'DOZ', label: 'Dozens' },
  { code: 'SET', label: 'Sets' },
  { code: 'SQM', label: 'Square Meters' },
  { code: 'KLR', label: 'Kilolitres' },
];

const ITEM_CATEGORIES = [
  { value: 'finished-goods', label: 'Finished Goods' },
  { value: 'raw-materials', label: 'Raw Materials' },
  { value: 'semi-finished', label: 'Semi-Finished Goods' },
  { value: 'consumables', label: 'Consumables' },
  { value: 'services', label: 'Services' },
  { value: 'trading', label: 'Trading Goods' },
  { value: 'spares', label: 'Spares & Accessories' },
];

const TAXABILITY_OPTIONS = [
  { value: 'taxable', label: 'Taxable' },
  { value: 'exempt', label: 'Exempt' },
  { value: 'nil-rated', label: 'Nil Rated' },
  { value: 'non-gst', label: 'Non-GST' },
];

const GST_RATES = [0, 5, 12, 18, 28];

const emptyFormData = {
  itemName: '',
  aliasSku: '',
  itemGroupCategory: '',
  uom: '',
  hsnCode: '',
  taxability: 'taxable',
  gstRate: 18,
  cessPercent: 0,
  salesPrice: 0,
  purchasePrice: 0,
  taxInclusive: false,
  openingQuantity: 0,
  valuationRate: 0,
  openingValue: 0,
  reorderLevel: 0,
  lowStockAlert: 0,
  maintainBatch: false,
  maintainExpiry: false,
  description: '',
};

const InputField = ({ label, required, type = 'text', value, onChange, error, helperText, placeholder, prefix, className = '' }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    <label className="text-sm font-medium text-text-primary">
      {label} {required && <span className="text-danger">*</span>}
    </label>
    <div className="relative">
      {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-disabled">{prefix}</span>}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
        placeholder={placeholder}
        className={`w-full ${prefix ? 'pl-7' : 'pl-3'} pr-3 py-2.5 text-sm rounded-lg border bg-surface text-text-primary placeholder:text-text-disabled outline-none transition-all duration-150 ${
          error ? 'border-danger focus:ring-2 focus:ring-danger/20' : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
        }`}
      />
    </div>
    {(error || helperText) && (
      <p className={`text-[11px] mt-0.5 ${error ? 'text-danger' : 'text-text-disabled'}`}>{error || helperText}</p>
    )}
  </div>
);

const TextAreaField = ({ label, required, value, onChange, error, placeholder, rows = 3, className = '' }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    <label className="text-sm font-medium text-text-primary">
      {label} {required && <span className="text-danger">*</span>}
    </label>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`w-full px-3 py-2.5 text-sm rounded-lg border bg-surface text-text-primary placeholder:text-text-disabled outline-none transition-all duration-150 resize-none ${
        error ? 'border-danger focus:ring-2 focus:ring-danger/20' : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
      }`}
    />
    {error && <p className="text-[11px] text-danger mt-0.5">{error}</p>}
  </div>
);

const SelectField = ({ label, required, value, onChange, error, options, valueKey = 'value', labelKey = 'label', className = '' }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    <label className="text-sm font-medium text-text-primary">
      {label} {required && <span className="text-danger">*</span>}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full px-3 py-2.5 text-sm rounded-lg border bg-surface text-text-primary outline-none transition-all duration-150 appearance-none cursor-pointer ${
        error ? 'border-danger focus:ring-2 focus:ring-danger/20' : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
      }`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394A3B8' d='M2.5 4.5L6 8l3.5-3.5'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 12px center',
        paddingRight: '32px',
      }}
    >
      <option value="">Select...</option>
      {options.map((opt) => (
        <option key={opt[valueKey]} value={opt[valueKey]}>{opt[labelKey]}</option>
      ))}
    </select>
    {error && <p className="text-[11px] text-danger mt-0.5">{error}</p>}
  </div>
);

const CheckboxField = ({ label, checked, onChange, className = '' }) => (
  <label className={`flex items-center gap-2.5 cursor-pointer py-1 ${className}`}>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/20 cursor-pointer"
    />
    <span className="text-sm text-text-primary">{label}</span>
  </label>
);

const ItemsEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { openTab, closeTab, tabs } = useTabStore();
  const { markDirty, markClean } = useFormDirtyStore();
  const { selectedCompanyId, setSelectedCompany, getSelectedCompany } = useCompanyStore();
  const tabId = `edit-item-${id}`;

  // Get company ID from URL first, then fallback to store/localStorage
  const urlCompanyId = searchParams.get('company') ? parseInt(searchParams.get('company')) : null;
  const effectiveCompanyId = urlCompanyId || getSelectedCompany();

  const [formData, setFormData] = useState({ ...emptyFormData });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCompanies, setIsLoadingCompanies] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [companies, setCompanies] = useState([]);

  const getCurrentUser = () => {
    const auth = sessionStorage.getItem('gst_auth');
    return auth ? JSON.parse(auth) : null;
  };

  // Load companies first
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      setIsLoadingCompanies(false);
      return;
    }

    setIsLoadingCompanies(true);
    window.api.company
      .list(user.id)
      .then((res) => {
        if (res.ok) {
          setCompanies(res.companies || []);

          // Sync company selection
          if (urlCompanyId) {
            setSelectedCompany(urlCompanyId);
          } else if (!selectedCompanyId && res.companies?.length > 0) {
            setSelectedCompany(res.companies[0].id);
          }
        }
      })
      .catch(() => {
        setSnackbar({ open: true, message: 'Failed to load companies', severity: 'error' });
      })
      .finally(() => {
        setIsLoadingCompanies(false);
      });
  }, [urlCompanyId, selectedCompanyId, setSelectedCompany]);

  // Load item data only AFTER companies are loaded
  useEffect(() => {
    if (isLoadingCompanies) {
      return;
    }

    if (!id || !effectiveCompanyId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    window.api.item
      .list(effectiveCompanyId)
      .then((res) => {
        if (res.ok) {
          const item = res.items.find((i) => String(i.id) === String(id));

          if (item) {
            setFormData(item);
          } else {
            setSnackbar({ open: true, message: 'Item not found', severity: 'error' });
          }
        } else {
          setSnackbar({ open: true, message: res.error || 'Failed to load item', severity: 'error' });
        }
      })
      .catch(() => {
        setSnackbar({ open: true, message: 'Failed to load item', severity: 'error' });
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id, effectiveCompanyId, isLoadingCompanies]);

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    markDirty(tabId);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.itemName.trim()) errors.itemName = 'Item name is required';
    if (!formData.uom) errors.uom = 'Please select a unit of measure';
    if (!formData.hsnCode.trim()) errors.hsnCode = 'HSN code is required';
    else if (!/^(\d{4}|\d{6}|\d{8})$/.test(formData.hsnCode)) errors.hsnCode = 'HSN must be 4, 6, or 8 digits';
    if (!formData.taxability) errors.taxability = 'Please select taxability';
    if (formData.salesPrice <= 0) errors.salesPrice = 'Sales price must be greater than 0';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const buildPayload = (form) => ({
    itemName: form.itemName,
    aliasSku: form.aliasSku,
    itemGroupCategory: form.itemGroupCategory,
    uom: form.uom,
    hsnCode: form.hsnCode,
    taxability: form.taxability,
    gstRate: form.gstRate,
    cessPercent: form.cessPercent,
    salesPrice: form.salesPrice,
    purchasePrice: form.purchasePrice,
    taxInclusive: form.taxInclusive,
    openingQuantity: form.openingQuantity,
    valuationRate: form.valuationRate,
    openingValue: form.openingValue,
    reorderLevel: form.reorderLevel,
    lowStockAlert: form.lowStockAlert,
    maintainBatch: form.maintainBatch,
    maintainExpiry: form.maintainExpiry,
    description: form.description,
  });

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const res = await window.api.item.update(effectiveCompanyId, parseInt(id), buildPayload(formData));
      if (res.ok) {
        markClean(tabId);
        setSnackbar({ open: true, message: 'Item updated successfully', severity: 'success' });
        setTimeout(() => {
          openTab('view-items', 'View Items', '/items');
          navigate('/items');
        }, 1000);
      } else {
        setSnackbar({ open: true, message: res.error || 'Failed to update item', severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Unexpected error', severity: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    markClean(tabId);
    const currentTab = tabs.find((t) => t.id === tabId);
    if (currentTab) {
      const path = closeTab(tabId);
      navigate(path || '/items');
    } else {
      navigate('/items');
    }
  };

  const handleCompanyChange = (newCompanyId) => {
    setSelectedCompany(newCompanyId);
    navigate(`/items/edit/${id}?company=${newCompanyId}`, { replace: true });
  };

  // Show loading while companies or item data is loading
  if (isLoadingCompanies || isLoading) {
    return (
      <div className="px-4 md:px-6 py-4 md:py-6">
        <div className="border border-border rounded-xl bg-surface flex items-center justify-center py-20">
          <p className="text-sm text-text-disabled">Loading...</p>
        </div>
      </div>
    );
  }

  if (companies.length === 0) {
    return (
      <div className="px-4 md:px-6 py-4 md:py-6">
        <div className="border border-border rounded-xl bg-surface flex flex-col items-center justify-center py-20 px-4">
          <InventoryOutlined sx={{ fontSize: 48, color: 'var(--color-text-disabled)', mb: 1 }} />
          <p className="text-sm font-medium text-text-disabled">No companies available</p>
          <Button onClick={handleCancel} variant="outlined" size="small" sx={{ mt: 2, textTransform: 'none', fontSize: 13, borderRadius: '8px' }}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-6 py-4 md:py-6 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="border border-border rounded-xl bg-surface">
        <div className="flex items-center gap-2 p-4 sm:px-6">
          <InventoryOutlined sx={{ fontSize: 20, color: 'var(--color-primary)' }} />
          <h2 className="text-sm sm:text-base font-semibold text-text-primary">Edit Item</h2>
        </div>

        <Divider sx={{ borderColor: 'var(--color-border)' }} />

        <div className="p-4 sm:p-6">
          <div className="mb-4 pb-4 border-b border-border">
            <div className="flex flex-col gap-1 max-w-xs">
              <label className="text-sm font-medium text-text-primary">
                Company <span className="text-danger">*</span>
              </label>
              <select
                value={effectiveCompanyId || ''}
                onChange={(e) => handleCompanyChange(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-border bg-surface text-text-primary outline-none transition-all duration-150 appearance-none cursor-not-allowed focus:border-primary focus:ring-2 focus:ring-primary/20 opacity-80"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394A3B8' d='M2.5 4.5L6 8l3.5-3.5'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 12px center',
                  paddingRight: '32px',
                }}
                disabled
              >
                <option value="">Select company...</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.companyName}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">1. Basic Information</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
            <InputField label="Item Name" required value={formData.itemName} onChange={(val) => handleFormChange('itemName', val)} error={formErrors.itemName} placeholder="Enter item name" />
            <InputField label="Alias / SKU" value={formData.aliasSku} onChange={(val) => handleFormChange('aliasSku', val)} placeholder="e.g. WM-X001" />
            <SelectField label="Item Group / Category" value={formData.itemGroupCategory} onChange={(val) => handleFormChange('itemGroupCategory', val)} options={ITEM_CATEGORIES} />
            <SelectField label="Unit of Measure" required value={formData.uom} onChange={(val) => handleFormChange('uom', val)} error={formErrors.uom} options={UOM_OPTIONS.map((o) => ({ value: o.code, label: `${o.code} – ${o.label}` }))} />
            <div className="col-span-1 sm:col-span-2 xl:col-span-4">
              <TextAreaField label="Description" value={formData.description} onChange={(val) => handleFormChange('description', val)} placeholder="Item description..." rows={2} />
            </div>
          </div>

          <div className="border-t border-border my-4" />

          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">2. GST & Statutory Details</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
            <InputField label="HSN Code" required value={formData.hsnCode} onChange={(val) => handleFormChange('hsnCode', val)} error={formErrors.hsnCode} helperText={!formErrors.hsnCode ? '4, 6, or 8 digits' : undefined} placeholder="e.g. 84716060" />
            <SelectField label="Taxability" required value={formData.taxability} onChange={(val) => handleFormChange('taxability', val)} error={formErrors.taxability} options={TAXABILITY_OPTIONS} />
            <SelectField label="GST Rate" required value={formData.gstRate} onChange={(val) => handleFormChange('gstRate', parseInt(val) || 0)} options={GST_RATES.map((r) => ({ value: r, label: `${r}%` }))} />
            <InputField label="Cess %" type="number" value={formData.cessPercent} onChange={(val) => handleFormChange('cessPercent', val)} placeholder="0" />
          </div>

          <div className="border-t border-border my-4" />

          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">3. Pricing & Valuation</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-3">
            <InputField label="Sales Price" required type="number" value={formData.salesPrice} onChange={(val) => handleFormChange('salesPrice', val)} error={formErrors.salesPrice} prefix="₹" placeholder="0" />
            <InputField label="Purchase Price" type="number" value={formData.purchasePrice} onChange={(val) => handleFormChange('purchasePrice', val)} prefix="₹" placeholder="0" />
            <CheckboxField label="Price is Tax Inclusive" checked={formData.taxInclusive} onChange={(val) => handleFormChange('taxInclusive', val)} className="pt-8" />
          </div>

          <div className="border-t border-border my-4" />

          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">4. Opening Stock</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
            <InputField label="Opening Quantity" type="number" value={formData.openingQuantity} onChange={(val) => handleFormChange('openingQuantity', val)} placeholder="0" />
            <InputField label="Valuation Rate" type="number" value={formData.valuationRate} onChange={(val) => handleFormChange('valuationRate', val)} prefix="₹" placeholder="0" />
                        <InputField label="Opening Value" type="number" value={formData.openingValue} onChange={(val) => handleFormChange('openingValue', val)} prefix="₹" placeholder="0" />
            <InputField label="Reorder Level" type="number" value={formData.reorderLevel} onChange={(val) => handleFormChange('reorderLevel', val)} placeholder="0" />
            <InputField label="Low Stock Alert" type="number" value={formData.lowStockAlert} onChange={(val) => handleFormChange('lowStockAlert', val)} placeholder="0" />
          </div>

          <div className="border-t border-border my-4" />

          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">5. Batch & Expiry</p>
          <div className="flex gap-6 mb-6">
            <CheckboxField label="Maintain Batch" checked={formData.maintainBatch} onChange={(val) => handleFormChange('maintainBatch', val)} />
            <CheckboxField label="Maintain Expiry" checked={formData.maintainExpiry} onChange={(val) => handleFormChange('maintainExpiry', val)} />
          </div>

          <div className="flex items-center gap-3 border-t border-border pt-4">
            <Button
              onClick={handleSubmit}
              variant="contained"
              disableElevation
              disabled={isSubmitting || !effectiveCompanyId}
              sx={{
                textTransform: 'none',
                bgcolor: 'var(--color-primary)',
                fontSize: 13,
                fontWeight: 600,
                borderRadius: '8px',
                px: 3,
                '&:hover': { bgcolor: 'var(--color-primary-dark)' },
                '&.Mui-disabled': { bgcolor: 'var(--color-border)', color: 'var(--color-text-disabled)' },
              }}
            >
              {isSubmitting ? 'Updating...' : 'Update Item'}
            </Button>
            <Button
              onClick={handleCancel}
              disabled={isSubmitting}
              sx={{
                textTransform: 'none',
                color: 'var(--color-text-secondary)',
                fontSize: 13,
                fontWeight: 500,
                px: 2,
                '&:hover': { bgcolor: 'var(--color-surface-hover)' },
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar({ open: false, message: '', severity: 'success' })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ mb: 2 }}
      >
        <Alert
          onClose={() => setSnackbar({ open: false, message: '', severity: 'success' })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: '8px', fontSize: 13 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default ItemsEdit;
