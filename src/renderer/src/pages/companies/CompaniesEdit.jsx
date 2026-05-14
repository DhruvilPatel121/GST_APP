import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Divider, Button, Snackbar, Alert } from '@mui/material';
import { BusinessOutlined } from '@mui/icons-material';
import useTabStore from '../../store/useTabStore';
import useFormDirtyStore from '../../store/useFormDirtyStore';

const INDIAN_STATES = [
  { code: '01', name: 'Jammu and Kashmir' },
  { code: '02', name: 'Himachal Pradesh' },
  { code: '03', name: 'Punjab' },
  { code: '04', name: 'Chandigarh' },
  { code: '05', name: 'Uttarakhand' },
  { code: '06', name: 'Haryana' },
  { code: '07', name: 'Delhi' },
  { code: '08', name: 'Rajasthan' },
  { code: '09', name: 'Uttar Pradesh' },
  { code: '10', name: 'Bihar' },
  { code: '11', name: 'Sikkim' },
  { code: '12', name: 'Arunachal Pradesh' },
  { code: '13', name: 'Nagaland' },
  { code: '14', name: 'Manipur' },
  { code: '15', name: 'Mizoram' },
  { code: '16', name: 'Tripura' },
  { code: '17', name: 'Meghalaya' },
  { code: '18', name: 'Assam' },
  { code: '19', name: 'West Bengal' },
  { code: '20', name: 'Jharkhand' },
  { code: '21', name: 'Odisha' },
  { code: '22', name: 'Chattisgarh' },
  { code: '23', name: 'Madhya Pradesh' },
  { code: '24', name: 'Gujarat' },
  { code: '25', name: 'Daman and Diu' },
  { code: '26', name: 'Dadra and Nagar Haveli' },
  { code: '27', name: 'Maharashtra' },
  { code: '28', name: 'Andhra Pradesh' },
  { code: '29', name: 'Karnataka' },
  { code: '30', name: 'Goa' },
  { code: '31', name: 'Lakshadweep' },
  { code: '32', name: 'Kerala' },
  { code: '33', name: 'Tamil Nadu' },
  { code: '34', name: 'Puducherry' },
  { code: '35', name: 'Andaman and Nicobar Islands' },
  { code: '36', name: 'Telangana' },
  { code: '37', name: 'Andhra Pradesh (New)' },
];

const REGISTRATION_TYPES = [
  { value: 'Regular', label: 'Regular' },
  { value: 'Composition', label: 'Composition' },
  { value: 'Unregistered', label: 'Unregistered' },
  { value: 'Input Service Distributor', label: 'Input Service Distributor' },
];

const emptyFormData = {
  companyName: '',
  authorizedSignatory: '',
  address: '',
  city: '',
  email: '',
  website: '',
  mobilePhone: '',
  officePhone: '',
  logo: '',
  notes: '',
  gstin: '',
  registrationType: 'Regular',
  state: '',
  stateCode: '',
  pan: '',
};

const InputField = ({ label, required, type = 'text', value, onChange, error, helperText, placeholder, prefix, disabled, className = '' }) => (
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
        disabled={disabled}
        className={`w-full ${prefix ? 'pl-7' : 'pl-3'} pr-3 py-2.5 text-sm rounded-lg border bg-surface text-text-primary placeholder:text-text-disabled outline-none transition-all duration-150 disabled:bg-surface-alt disabled:cursor-not-allowed ${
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

const CompaniesEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { openTab, closeTab, tabs } = useTabStore();
  const { markDirty, markClean } = useFormDirtyStore();
  const tabId = `edit-company-${id}`;

  const [formData, setFormData] = useState({ ...emptyFormData });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const getCurrentUser = () => {
    const auth = sessionStorage.getItem('gst_auth');
    return auth ? JSON.parse(auth) : null;
  };

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) return;

    setIsLoading(true);
    window.api.company
      .list(user.id)
      .then((res) => {
        if (res.ok) {
          const company = res.companies.find((c) => c.id === parseInt(id));
          if (company) {
            setFormData({ ...emptyFormData, ...company });
          } else {
            setSnackbar({ open: true, message: 'Company not found', severity: 'error' });
          }
        } else {
          setSnackbar({ open: true, message: res.error || 'Failed to load company', severity: 'error' });
        }
      })
      .catch(() => {
        setSnackbar({ open: true, message: 'Failed to load company', severity: 'error' });
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    markDirty(tabId);
  };

  const handleGstinChange = (val) => {
    const value = val.toUpperCase();
    handleFormChange('gstin', value);
    if (value.length === 15) {
      const pan = value.substring(2, 12);
      const stateCode = value.substring(0, 2);
      const stateObj = INDIAN_STATES.find((s) => s.code === stateCode);
      setFormData((prev) => ({
        ...prev,
        gstin: value,
        pan,
        stateCode,
        state: stateObj ? stateObj.name : prev.state,
      }));
      markDirty(tabId);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => handleFormChange('logo', reader.result);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.companyName.trim()) errors.companyName = 'Company name is required';
    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) errors.email = 'Invalid email format';
    if (formData.gstin && formData.gstin.length !== 15) errors.gstin = 'GSTIN must be 15 characters';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const buildPayload = (form) => ({
    companyName: form.companyName,
    authorizedSignatory: form.authorizedSignatory,
    address: form.address,
    city: form.city,
    email: form.email,
    website: form.website,
    mobilePhone: form.mobilePhone,
    officePhone: form.officePhone,
    logo: form.logo,
    notes: form.notes,
    gstin: form.gstin,
    registrationType: form.registrationType,
    state: form.state,
    stateCode: form.stateCode,
    pan: form.pan,
  });

  const handleSubmit = async () => {
    if (!validateForm()) return;
    const user = getCurrentUser();
    if (!user) {
      setSnackbar({ open: true, message: 'User not logged in', severity: 'error' });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await window.api.company.update(user.id, parseInt(id), buildPayload(formData));
      if (res.ok) {
        markClean(tabId);
        setSnackbar({ open: true, message: 'Company updated successfully', severity: 'success' });
        setTimeout(() => {
          openTab('view-companies', 'View Companies', '/companies');
          navigate('/companies');
        }, 1000);
      } else {
        setSnackbar({ open: true, message: res.error || 'Failed to update company', severity: 'error' });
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
    if (currentTab) closeTab(tabId);
    navigate('/companies');
  };

  if (isLoading) {
    return (
      <div className="px-4 md:px-6 py-4 md:py-6">
        <div className="border border-border rounded-xl bg-surface flex items-center justify-center py-20">
          <p className="text-sm text-text-disabled">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 md:px-6 py-4 md:py-6 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="border border-border rounded-xl bg-surface">
        <div className="flex items-center gap-2 p-4 sm:px-6">
          <BusinessOutlined sx={{ fontSize: 20, color: 'var(--color-primary)' }} />
          <h2 className="text-sm sm:text-base font-semibold text-text-primary">Edit Company</h2>
        </div>

        <Divider sx={{ borderColor: 'var(--color-border)' }} />

        <div className="p-4 sm:p-6">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
            1. Basic Information
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
            <div className="col-span-1 sm:col-span-2 xl:col-span-4 flex items-end gap-4">
              <div className="flex-shrink-0">
                {formData.logo ? (
                  <img src={formData.logo} alt="Logo" className="w-16 h-16 rounded-lg object-cover border border-border" />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-surface-hover border border-border flex items-center justify-center">
                    <BusinessOutlined sx={{ fontSize: 24, color: 'var(--color-text-disabled)' }} />
                  </div>
                )}
              </div>
              <div className="flex-grow">
                <label className="text-sm font-medium text-text-primary">Company Logo</label>
                <div className="mt-1">
                  <Button component="label" size="small" sx={{ textTransform: 'none', fontSize: 12 }}>
                    {formData.logo ? 'Change Logo' : 'Upload Logo'}
                    <input type="file" hidden accept="image/*" onChange={handleLogoUpload} />
                  </Button>
                </div>
              </div>
            </div>
            <InputField label="Company Name" required value={formData.companyName} onChange={(val) => handleFormChange('companyName', val)} error={formErrors.companyName} placeholder="Enter company name" />
            <InputField label="Authorized Signatory" value={formData.authorizedSignatory} onChange={(val) => handleFormChange('authorizedSignatory', val)} placeholder="Contact person" />
            <InputField label="Email" type="email" value={formData.email} onChange={(val) => handleFormChange('email', val)} error={formErrors.email} placeholder="contact@company.com" />
            <InputField label="Website" value={formData.website} onChange={(val) => handleFormChange('website', val)} placeholder="www.company.com" />
            <InputField label="Mobile Phone" value={formData.mobilePhone} onChange={(val) => handleFormChange('mobilePhone', val)} placeholder="+91..." />
            <InputField label="Office Phone" value={formData.officePhone} onChange={(val) => handleFormChange('officePhone', val)} placeholder="022..." />
            <InputField label="City" value={formData.city} onChange={(val) => handleFormChange('city', val)} placeholder="Mumbai" className="xl:col-span-2" />
            <div className="col-span-1 sm:col-span-2 xl:col-span-4">
              <TextAreaField label="Address" value={formData.address} onChange={(val) => handleFormChange('address', val)} placeholder="Full address" rows={2} />
            </div>
            <div className="col-span-1 sm:col-span-2 xl:col-span-4">
              <TextAreaField label="Notes" value={formData.notes} onChange={(val) => handleFormChange('notes', val)} placeholder="Any additional notes..." rows={2} />
            </div>
          </div>

          <div className="border-t border-border my-4" />

          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
            2. GST & Tax Details
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
            <InputField label="GSTIN" value={formData.gstin} onChange={handleGstinChange} error={formErrors.gstin} placeholder="15-digit GSTIN" helperText="Auto-extracts PAN & State" />
            <SelectField label="Registration Type" value={formData.registrationType} onChange={(val) => handleFormChange('registrationType', val)} options={REGISTRATION_TYPES} />
            <InputField label="PAN" value={formData.pan} disabled placeholder="Auto-filled from GSTIN" />
            <SelectField label="State" value={formData.state} onChange={(val) => handleFormChange('state', val)} options={INDIAN_STATES.map((s) => ({ value: s.name, label: s.name }))} />
            <InputField label="State Code" value={formData.stateCode} disabled placeholder="Auto-filled" />
          </div>

          <div className="flex items-center gap-3 border-t border-border pt-4">
            <Button
              onClick={handleSubmit}
              variant="contained"
              disableElevation
              disabled={isSubmitting}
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
              {isSubmitting ? 'Updating...' : 'Update Company'}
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

export default CompaniesEdit;
