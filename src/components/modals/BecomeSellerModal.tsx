import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context';
import {
  X,
  Store,
  KeyRound,
  ArrowRight,
  Mail,
  Lock,
  AlertCircle,
  Eye,
  EyeOff,
  FileCheck2,
  UserPlus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SellerForgotPasswordPanel from '../seller/SellerForgotPasswordPanel';

export default function BecomeSellerModal() {
  const navigate = useNavigate();
  const {
    becomeSellerModalOpen,
    setBecomeSellerModalOpen,
    loginAsSeller,
    showToast,
  } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [otpCode, setOtpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<any>(null);
  const [showForgotNotice, setShowForgotNotice] = useState(false);

  const handleClose = () => {
    setBecomeSellerModalOpen(false);
    setLoginError(null);
    setErrorCode(null);
    setErrorDetails(null);
    setShowForgotNotice(false);
    setIdentifier('');
    setPassword('');
    setOtpCode('');
    setShowPassword(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      const msg = 'Please enter your store username, mobile number, or email and password.';
      setLoginError(msg);
      showToast(msg, 'error');
      return;
    }

    setLoading(true);
    setLoginError(null);
    setErrorCode(null);
    setErrorDetails(null);
    try {
      await loginAsSeller({
        identifier: identifier.trim(),
        password,
        remember_me: rememberMe,
        ...(otpCode.trim() ? { otp_code: otpCode.trim() } : {}),
      });
      handleClose();
      navigate('/seller');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Seller sign in failed. Please check your credentials.';
      setLoginError(msg);
      setErrorCode((err as any)?.code || (err as any)?.error?.code || null);
      setErrorDetails((err as any)?.data || (err as any)?.error || null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {becomeSellerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto select-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-xs cursor-pointer"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            data-testid="become-seller-login-modal"
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto my-auto bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 z-10"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Seller Login"
              className="absolute top-5 right-5 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4 pr-8">
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 text-[#059669] dark:text-emerald-400 flex items-center justify-center shadow-xs shrink-0">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:text-emerald-400 block">
                  OyoPasal Partner Portal
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 font-display leading-tight">
                  {showForgotNotice ? 'Merchant Password Reset' : 'Seller Login'}
                </h2>
              </div>
            </div>

            {!showForgotNotice && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-5">
                Sign in with your approved store email, mobile number, or username to manage products, variations, and live orders.
              </p>
            )}

            {loginError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 text-xs font-medium space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <span>{loginError}</span>
                </div>
                {errorCode === 'VENDOR_PENDING_APPROVAL' && (
                  <button
                    type="button"
                    onClick={() => {
                      const trackRef = errorDetails?.application_number || identifier.trim();
                      handleClose();
                      navigate(trackRef ? `/seller/track?id=${encodeURIComponent(trackRef)}` : '/seller/track');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[11px] cursor-pointer"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>Track Store Approval Status</span>
                  </button>
                )}
              </div>
            )}

            {showForgotNotice ? (
              <SellerForgotPasswordPanel
                defaultIdentifier={identifier}
                onClose={() => setShowForgotNotice(false)}
              />
            ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  Email, Mobile Number, or Username <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="store@example.com or 98XXXXXXXX"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 dark:placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotNotice((v) => !v)}
                    className="text-xs font-bold text-[#059669] dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>Forgot Password?</span>
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter seller password"
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 dark:placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {errorCode === 'TWO_FACTOR_REQUIRED' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    2FA Verification Code
                  </label>
                  <input
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="6-digit OTP code"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#059669]"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#059669] cursor-pointer"
                />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Keep me signed in on this device
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? 'Signing in...' : 'Sign In to Seller Dashboard'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            )}

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/seller/apply');
                }}
                className="inline-flex items-center gap-1.5 font-bold text-[#059669] dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Apply as a New Partner Store</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/seller/track');
                }}
                className="font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:underline cursor-pointer"
              >
                Track Application
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
