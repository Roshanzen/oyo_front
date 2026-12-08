import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useLanguage } from '../../hooks';
import { getPostLoginRedirectPath, validatePassword, validateRequired } from '../../utils';
import {
  X,
  LogIn,
  UserPlus,
  Phone,
  Lock,
  User,
  Store,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function LoginModal() {
  const navigate = useNavigate();
  const {
    loginModalOpen,
    setLoginModalOpen,
    loginCustomer,
    registerCustomer,
    signInWithGoogle,
  } = useAuth();
  const { t } = useLanguage();

  const [mode, setMode] = useState<'signin' | 'create'>('signin');
  const [fullName, setFullName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loginModalOpen) {
      setError('');
      setEmailOrPhone('');
      setPassword('');
      setFullName('');
      setShowPassword(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLoginModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [loginModalOpen, setLoginModalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'create' && validateRequired(fullName, t('login.fullNameLabel') || 'Full Name')) {
      setError(t('login.errorName') || 'Please enter your full name');
      return;
    }
    if (validateRequired(emailOrPhone, t('login.identifierLabel') || 'Mobile Number or Email')) {
      setError(t('login.errorMissing') || 'Please enter your mobile number or email');
      return;
    }

    const passwordErr = validatePassword(password, mode === 'create' ? 8 : 6);
    if (passwordErr) {
      setError(passwordErr);
      return;
    }

    setLoading(true);
    try {
      let authedUser;
      if (mode === 'create') {
        authedUser = await registerCustomer({
          full_name: fullName.trim(),
          phone_or_email: emailOrPhone.trim(),
          password,
        });
      } else {
        authedUser = await loginCustomer({
          phone_or_email: emailOrPhone.trim(),
          password,
        });
      }
      setFullName('');
      setEmailOrPhone('');
      setPassword('');

      if (authedUser) {
        const targetPath = getPostLoginRedirectPath(authedUser, window.location.pathname);
        if (targetPath && targetPath !== window.location.pathname) {
          navigate(targetPath);
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to authenticate. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const authedUser = await signInWithGoogle();
      if (authedUser) {
        const targetPath = getPostLoginRedirectPath(authedUser, window.location.pathname);
        if (targetPath && targetPath !== window.location.pathname) {
          navigate(targetPath);
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google sign-in was cancelled or unavailable.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {loginModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]"
          onClick={() => setLoginModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-login-title"
            className="relative w-full max-w-[410px] bg-white rounded-[26px] border border-slate-100 shadow-[0_16px_48px_rgba(0,0,0,0.08)] p-6 sm:p-8 select-none dark:bg-[#111827] dark:border-slate-800"
          >
            {/* Circular Close Button (X) at Top Right */}
            <button
              type="button"
              onClick={() => setLoginModalOpen(false)}
              aria-label={t('common.cancel') || 'Close'}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F0F2F5] hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer dark:text-slate-400 dark:hover:text-slate-100"
            >
              <X className="w-4 h-4 stroke-[2.2]" />
            </button>

            {/* OyoPasal Branding Title Lockup */}
            <div className="flex flex-col items-center justify-center text-center pt-1 mb-5 select-none">
              <div className="flex items-center justify-center gap-2.5">
                {/* 3D Red Location Pin with White Concentric Ring */}
                <svg viewBox="0 0 40 52" className="w-8 h-10 shrink-0 drop-shadow-xs" fill="none" aria-hidden="true">
                  <defs>
                    <radialGradient id="loginPinRedGrad" cx="32%" cy="28%" r="72%">
                      <stop offset="0%" stopColor="#FF4747" />
                      <stop offset="45%" stopColor="#EA2825" />
                      <stop offset="90%" stopColor="#C4120F" />
                      <stop offset="100%" stopColor="#9C0A07" />
                    </radialGradient>
                  </defs>
                  <path
                    d="M20 2C10.06 2 2 10.06 2 20c0 13.5 15.6 28.1 17.1 29.4a1.4 1.4 0 001.8 0C22.4 48.1 38 33.5 38 20 38 10.06 29.94 2 20 2z"
                    fill="url(#loginPinRedGrad)"
                  />
                  <circle cx="20" cy="19" r="6" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
                </svg>

                {/* Brand Wordmark: OYO in Red, PASAL in Green */}
                <h2
                  id="customer-login-title"
                  className="text-2xl sm:text-[27px] font-black tracking-tight leading-none flex items-center font-display"
                >
                  <span className="text-[#EA2825]">OYO</span>
                  <span className="text-[#009640] ml-1.5">PASAL</span>
                </h2>
              </div>

              {/* Tagline below */}
              <span className="text-[9.5px] sm:text-[10px] font-bold tracking-[0.14em] text-slate-800 mt-1 leading-tight dark:text-slate-200">
                CROWDBUYING / MARKETPLACE
              </span>
              <span className="sr-only">LOCAL DELIVERY & MARKETPLACE</span>
            </div>

            {/* Sign In / Create Account Tabs */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#EEF1F4] gap-1 mb-5 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-white text-[#008B62] shadow-[0_2px_6px_rgba(0,0,0,0.05)] dark:bg-[#111827]'
                    : 'text-slate-500 hover:text-slate-700 bg-transparent dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <LogIn className="w-4 h-4 stroke-[2.2]" />
                <span>{t('login.tabSignIn') || 'Sign In'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('create');
                  setError('');
                }}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  mode === 'create'
                    ? 'bg-white text-[#008B62] shadow-[0_2px_6px_rgba(0,0,0,0.05)] dark:bg-[#111827]'
                    : 'text-slate-500 hover:text-slate-700 bg-transparent dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <UserPlus className="w-4 h-4 stroke-[2.2]" />
                <span>{t('login.tabCreate') || 'Create Account'}</span>
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-2 p-3 mb-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <div className="flex-1 flex flex-col gap-1">
                  <span>{error}</span>
                  {mode === 'create' && error.toLowerCase().includes('already exists') && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setError('');
                      }}
                      className="text-left text-xs font-bold text-[#008B62] underline hover:no-underline cursor-pointer"
                    >
                      Switch to Sign In →
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
              {/* Full Name (Registration only) */}
              {mode === 'create' && (
                <div>
                  <label
                    htmlFor="customer-register-fullname"
                    className="block text-[13px] font-semibold text-slate-700 mb-1.5 dark:text-slate-200"
                  >
                    {t('login.fullNameLabel') || 'Full Name'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.6]" />
                    <input
                      id="customer-register-fullname"
                      name="customer_fullname"
                      type="text"
                      autoComplete="off"
                      value={fullName ?? ''}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#F4F6F8] border border-slate-200/80 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#008B62] focus:ring-2 focus:ring-[#008B62]/10 transition-all outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:focus:bg-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* Mobile Number or Email */}
              <div>
                <label
                  htmlFor="customer-login-identifier"
                  className="block text-[13px] font-semibold text-slate-700 mb-1.5 dark:text-slate-200"
                >
                  Mobile Number or Email
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.6]" />
                  <input
                    id="customer-login-identifier"
                    name="customer_identifier"
                    type="text"
                    autoComplete="off"
                    value={emailOrPhone ?? ''}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    placeholder="Enter your mobile number or email"
                    className="w-full h-12 pl-10 pr-4 rounded-xl bg-[#F4F6F8] border border-slate-200/80 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#008B62] focus:ring-2 focus:ring-[#008B62]/10 transition-all outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:focus:bg-slate-900"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="customer-login-password"
                  className="block text-[13px] font-semibold text-slate-700 mb-1.5 dark:text-slate-200"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.6]" />
                  <input
                    id="customer-login-password"
                    name="customer_password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'create' ? 'new-password' : 'off'}
                    value={password ?? ''}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-12 pl-10 pr-10 rounded-xl bg-[#F4F6F8] border border-slate-200/80 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#008B62] focus:ring-2 focus:ring-[#008B62]/10 transition-all outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:focus:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer p-1 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5 stroke-[1.7]" /> : <Eye className="w-4.5 h-4.5 stroke-[1.7]" />}
                  </button>
                </div>
                {mode === 'create' && (
                  <p className="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
                    Must contain at least 8 characters.
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 mt-5 rounded-xl bg-[#008B62] hover:bg-[#007A55] active:bg-[#006C4B] disabled:opacity-60 text-white font-bold text-[15px] shadow-[0_4px_14px_rgba(0,139,98,0.22)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>{t('login.submitting') || 'Please wait...'}</span>
                  </>
                ) : mode === 'signin' ? (
                  <>
                    <LogIn className="w-4 h-4 stroke-[2.2] text-white" />
                    <span>Login to My Account</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 stroke-[2.2] text-white" />
                    <span>Create My Account</span>
                  </>
                )}
              </button>

              {/* Optional Subtle Google Sign-In */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={googleLoading}
                  className="w-full h-10 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-700 font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs dark:bg-[#111827] dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-800"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>{googleLoading ? (t('account.signingIn') || 'Signing in...') : (t('login.googleBtn') || 'Continue with Google')}</span>
                </button>
              </div>
            </form>

            {/* Seller Portal Footer */}
            <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-xs sm:text-[13px] dark:border-slate-800">
              <span className="text-slate-500 font-medium dark:text-slate-400">
                Are you a store owner?
              </span>
              <button
                type="button"
                onClick={() => {
                  setLoginModalOpen(false);
                  navigate('/seller');
                }}
                className="inline-flex items-center gap-1.5 font-bold text-[#008B62] hover:text-[#007A55] hover:underline cursor-pointer transition-colors"
              >
                <Store className="w-4 h-4 text-[#008B62]" />
                <span>{t('login.goSellerPortal') || 'Open Seller Portal →'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
