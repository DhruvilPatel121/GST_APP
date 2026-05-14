import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  IconButton,
  CircularProgress,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';

const USERS_KEY = 'gst_users';

const getUsers = () => {
  const stored = localStorage.getItem(USERS_KEY);
  if (stored) return JSON.parse(stored);
  const defaults = [
    { username: 'user1', password: 'user1', email: 'user1@example.com', mobile: '9000000001' },
    { username: 'user2', password: 'user2', email: 'user2@example.com', mobile: '9000000002' },
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(defaults));
  return defaults;
};

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const resetForm = () => {
    setUsername('');
    setEmail('');
    setMobile('');
    setPassword('');
    setError('');
    setSuccess('');
    setShowPassword(false);
  };

  const switchMode = () => {
    setIsSignUp(!isSignUp);
    resetForm();
  };

  const handleSubmit =  async (e) => {
     e.preventDefault();
  setError('');
  setSuccess('');

  // === your existing validation ===
  if (isSignUp) {
    if (!username.trim() || !email.trim() || !mobile.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Invalid email format');
      return;
    }
    if (!/^\d{10}$/.test(mobile)) {
      setError('Mobile number must be 10 digits');
      return;
    }
  } else {
    if (!email.trim() || !password.trim()) {
      setError('Please enter email and password');
      return;
    }
  }
  // === end validation ===

  setIsLoading(true);

  try {
    if (isSignUp) {
      // call Electron/Prisma signup
      const res = await window.api.auth.signup({ username, email, mobile, password });

      if (!res.ok) {
        setError(res.error || 'Signup failed');
      } else {
        setSuccess(res.message || 'Account created successfully! You can now sign in.');
        setUsername('');
        setEmail('');
        setMobile('');
        setPassword('');

        setTimeout(() => {
          setIsSignUp(false);
          setSuccess('');
        }, 1500);
      }
    } else {
      // call Electron/Prisma login
      const res = await window.api.auth.login(email, password);

      if (!res.ok) {
        setError(res.error || 'Invalid email or password');
      } else {
        // ↓↓↓ THIS is the snippet you asked about ↓↓↓
        sessionStorage.setItem(
          'gst_auth',
          JSON.stringify({
            id: res.user.id,
            username: res.user.username,
            email: res.user.email
          })
        );
        navigate('/dashboard', { replace: true });
      }
    }
  } catch (err) {
    console.error(err);
    setError('Unexpected error. Please try again.');
  } finally {
    setIsLoading(false);
  }
  };

  const fillCredentials = (em, pass) => {
    setEmail(em);
    setPassword(pass);
    setError('');
    setSuccess('');
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 py-6 sm:px-6 overflow-auto">
      <div className="w-full max-w-[400px]">

        {/* logo */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="w-11 h-11 sm:w-12 sm:h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-3 sm:mb-4
                          shadow-[0_2px_8px_rgba(25,118,210,0.25)]">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white"
                 strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-[28px] font-semibold text-text-primary tracking-tight leading-tight">
            GST Billing Suite
          </h1>
          <p className="text-text-secondary text-xs sm:text-sm mt-1.5">
            {isSignUp ? 'Create a new account' : 'Sign in to your account'}
          </p>
        </div>

        {/* card */}
        <div className="bg-surface rounded-xl border border-border p-5 sm:p-6 md:p-8
                        shadow-[0px_1px_3px_rgba(0,0,0,0.04)]">

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">

            {/* error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-danger text-xs sm:text-sm rounded-lg px-3 sm:px-4 py-2.5 sm:py-3
                              flex items-start sm:items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5 sm:mt-0">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* success */}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-xs sm:text-sm rounded-lg px-3 sm:px-4 py-2.5 sm:py-3
                              flex items-start sm:items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5 sm:mt-0">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>{success}</span>
              </div>
            )}

            {/* username - signup only */}
            {isSignUp && (
              <div>
                <label className="block text-xs sm:text-[13px] font-medium text-text-primary mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setError(''); }}
                    placeholder="Enter username"
                    autoComplete="username"
                    className="w-full h-10 sm:h-11 md:h-12 pl-10 pr-4 rounded-lg border border-border bg-surface
                               text-text-primary text-sm placeholder:text-text-disabled
                               outline-none transition-all duration-200
                               focus:border-primary focus:shadow-[0_0_0_3px_rgba(25,118,210,0.1)]"
                  />
                </div>
              </div>
            )}

            {/* email */}
            <div>
              <label className="block text-xs sm:text-[13px] font-medium text-text-primary mb-1.5">
                Email
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); setSuccess(''); }}
                  placeholder="Enter email"
                  autoComplete="email"
                  autoFocus
                  className="w-full h-10 sm:h-11 md:h-12 pl-10 pr-4 rounded-lg border border-border bg-surface
                             text-text-primary text-sm placeholder:text-text-disabled
                             outline-none transition-all duration-200
                             focus:border-primary focus:shadow-[0_0_0_3px_rgba(25,118,210,0.1)]"
                />
              </div>
            </div>

            {/* mobile - signup only */}
            {isSignUp && (
              <div>
                <label className="block text-xs sm:text-[13px] font-medium text-text-primary mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.45 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.56a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => { setMobile(e.target.value.replace(/\D/g, '').slice(0, 10)); setError(''); }}
                    placeholder="10-digit mobile number"
                    autoComplete="tel"
                    className="w-full h-10 sm:h-11 md:h-12 pl-10 pr-4 rounded-lg border border-border bg-surface
                               text-text-primary text-sm placeholder:text-text-disabled
                               outline-none transition-all duration-200
                               focus:border-primary focus:shadow-[0_0_0_3px_rgba(25,118,210,0.1)]"
                  />
                </div>
              </div>
            )}

            {/* password */}
            <div>
              <label className="block text-xs sm:text-[13px] font-medium text-text-primary mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                       strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); setSuccess(''); }}
                  placeholder="Enter password"
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  className="w-full h-10 sm:h-11 md:h-12 pl-10 pr-11 rounded-lg border border-border bg-surface
                             text-text-primary text-sm placeholder:text-text-disabled
                             outline-none transition-all duration-200
                             focus:border-primary focus:shadow-[0_0_0_3px_rgba(25,118,210,0.1)]"
                />
                <div className="absolute right-1 top-1/2 -translate-y-1/2">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    size="small"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    sx={{
                      color: 'var(--color-text-secondary)',
                      '&:hover': { color: 'var(--color-text-primary)' },
                    }}
                  >
                    {showPassword ? (
                      <VisibilityOff sx={{ fontSize: 18 }} />
                    ) : (
                      <Visibility sx={{ fontSize: 18 }} />
                    )}
                  </IconButton>
                </div>
              </div>
            </div>

            {/* submit */}
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isLoading}
              disableElevation
              sx={{
                height: { xs: 40, sm: 44, md: 48 },
                borderRadius: '0.5rem',
                textTransform: 'none',
                fontSize: '0.875rem',
                fontWeight: 500,
                backgroundColor: 'var(--color-primary-dark)',
                '&:hover': {
                  backgroundColor: 'var(--color-primary)',
                },
                '&:active': {
                  transform: 'scale(0.98)',
                },
                '&.Mui-disabled': {
                  backgroundColor: 'var(--color-primary-dark)',
                  color: '#fff',
                  opacity: 0.6,
                },
                transition: 'all 0.15s ease',
              }}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <CircularProgress size={16} sx={{ color: '#fff' }} />
                  {isSignUp ? 'Creating Account...' : 'Signing in...'}
                </span>
              ) : (
                isSignUp ? 'Sign Up' : 'Sign In'
              )}
            </Button>

            {/* switch mode */}
            <p className="text-center text-xs sm:text-sm text-text-secondary">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <Button
                variant="text"
                onClick={switchMode}
                size="small"
                sx={{
                  textTransform: 'none',
                  fontWeight: 500,
                  fontSize: 'inherit',
                  color: 'var(--color-primary)',
                  padding: 0,
                  minWidth: 'auto',
                  verticalAlign: 'baseline',
                  '&:hover': {
                    backgroundColor: 'transparent',
                    textDecoration: 'underline',
                  },
                }}
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </Button>
            </p>
          </form>
        </div>

        {/* demo credentials */}
        {!isSignUp && (
          <div className="mt-5 sm:mt-6 text-center">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-text-disabled mb-2 sm:mb-2.5 font-medium">
              Demo Credentials
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-3">
              <Button
                variant="outlined"
                onClick={() => fillCredentials('user1@example.com', 'user1')}
                size="small"
                sx={{
                  borderRadius: '0.5rem',
                  textTransform: 'none',
                  fontSize: '0.75rem',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                  backgroundColor: 'var(--color-surface)',
                  px: 2,
                  py: 1,
                  '&:hover': {
                    borderColor: 'rgba(25,118,210,0.3)',
                    color: 'var(--color-primary)',
                    backgroundColor: 'rgba(227,242,253,0.3)',
                  },
                  transition: 'all 0.15s ease',
                }}
              >
                <span className="font-medium">User 1</span>
                <span className="text-text-disabled mx-1.5">·</span>
                <span className="font-mono">user1@example.com / user1</span>
              </Button>
              <Button
                variant="outlined"
                onClick={() => fillCredentials('user2@example.com', 'user2')}
                size="small"
                sx={{
                  borderRadius: '0.5rem',
                  textTransform: 'none',
                  fontSize: '0.75rem',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                  backgroundColor: 'var(--color-surface)',
                  px: 2,
                  py: 1,
                  '&:hover': {
                    borderColor: 'rgba(25,118,210,0.3)',
                    color: 'var(--color-primary)',
                    backgroundColor: 'rgba(227,242,253,0.3)',
                  },
                  transition: 'all 0.15s ease',
                }}
              >
                <span className="font-medium">User 2</span>
                <span className="text-text-disabled mx-1.5">·</span>
                <span className="font-mono">user2@example.com / user2</span>
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Login;
