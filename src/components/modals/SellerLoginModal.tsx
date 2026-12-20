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
  Sparkles,
  Eye,
  EyeOff,
  Smartphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SellerForgotPasswordPanel from '../seller/SellerForgotPasswordPanel';

export default function SellerLoginModal() {
  const navigate = useNavigate();
  const {
    sellerLoginModalOpen,
    setSellerLoginModalOpen,
    setBecomeSellerModalOpen,
    loginAsSeller,
    showToast,
    t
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
    setSellerLoginModalOpen(false);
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
      showToast('Please enter both store email/phone and password', 'error');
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
      const msg = err instanceof Error ? err.message : 'Login failed';
      setLoginError(msg);
      const code = (err as any)?.code || (err as any)?.error?.code || null;
      setErrorCode(code);
      const data = (err as any)?.data || (err as any)?.error || null;
      setErrorDetails(data);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenBecomeSeller = () => {
    handleClose();
    navigate('/become-seller');
  };

  return (
    <AnimatePresence>
      {sellerLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto select-none">
          {/* Backdrop with Fade */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/75 backdrop-blur-xs cursor-pointer"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto my-auto bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 z-10"
          >
            {/* Header */}
            <div className="relative p-6 pb-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-900/20 shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 truncate">
                      {showForgotNotice ? 'Merchant Password Reset' : t('slogin.title')}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Merchant Portal &amp; Inventory Access
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:text-slate-300 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              {loginError && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      {errorCode === 'CUSTOMER_ACCOUNT_ONLY' && (
                        <p className="font-bold text-amber-950 mb-1">
                          Customer Account Detected
                        </p>
                      )}
                      {errorCode === 'APPLICATION_PENDING_REVIEW' && (
                        <p className="font-bold text-amber-950 mb-1">
                          Seller Application Under Review
                        </p>
                      )}
                      {errorCode === 'ACCOUNT_AWAITING_ACTIVATION' && (
                        <p className="font-bold text-amber-950 mb-1">
                          Store Approved — Activation Pending
                        </p>
                      )}
                      <p className="font-medium leading-relaxed">{loginError}</p>
                    </div>
                  </div>

                  {errorCode === 'APPLICATION_PENDING_REVIEW' ? (
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        navigate(`/seller/track?email=${encodeURIComponent(identifier.trim())}`);
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>Track Application Status</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : errorCode === 'ACCOUNT_AWAITING_ACTIVATION' ? (
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        navigate(`/seller/track?email=${encodeURIComponent(identifier.trim())}`);
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Store className="w-3.5 h-3.5" />
                      <span>Check Status & Activation Link</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={handleOpenBecomeSeller}
                        className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <Store className="w-3.5 h-3.5" />
                        <span>Apply to Become a Partner Store</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {errorCode === 'CUSTOMER_ACCOUNT_ONLY' && (
                        <button
                          type="button"
                          onClick={() => {
                            handleClose();
                            navigate('/');
                          }}
                          className="w-full py-2 px-3 rounded-xl border border-amber-300 hover:bg-amber-100 text-amber-900 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>Continue Shopping as Customer</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {showForgotNotice ? (
                <SellerForgotPasswordPanel
                  defaultIdentifier={identifier}
                  onClose={() => setShowForgotNotice(false)}
                />
              ) : (
              <form onSubmit={handleLogin} autoComplete="off" className="space-y-4">
                <div>
                  <label
                    htmlFor="merchant-store-identifier"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    Store Username / ID (or Email / Phone)
                  </label>
                  <div className="relative">
                    <input
                      id="merchant-store-identifier"
                      name="merchant_identifier"
                      type="text"
                      value={identifier ?? ''}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Enter your registered store ID, email, or phone"
                      required
                      autoComplete="off"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Sign in with your chosen store username, store ID, email, or phone.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="merchant-secret-password"
                      className="block text-xs font-bold text-slate-700"
                    >
                      {t('slogin.passLabel')}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotNotice(true)}
                      className="text-xs text-emerald-600 hover:underline cursor-pointer"
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="merchant-secret-password"
                      name="merchant_password"
                      type={showPassword ? 'text' : 'password'}
                      value={password ?? ''}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your seller password"
                      required
                      autoComplete="off"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {(errorCode === 'TWO_FACTOR_REQUIRED' || otpCode.length > 0) && (
                  <div>
                    <label
                      htmlFor="modal-merchant-otp"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Authenticator 2FA Code (6 digits)
                    </label>
                    <div className="relative">
                      <input
                        id="modal-merchant-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="Enter 6-digit code"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-300 text-slate-900 placeholder-slate-400 text-sm tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      />
                      <Smartphone className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3 pointer-events-none" />
                    </div>
                  </div>
                )}

                <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Remember me for 30 days</span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-900/20 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{t('slogin.signIn')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
              )}

              {/* Bottom Apply CTA */}
              <div className="pt-4 border-t border-slate-200 text-center">
                <p className="text-xs text-slate-500 mb-1.5">
                  Want to sell on OyoPasal?
                </p>
                <button
                  type="button"
                  onClick={handleOpenBecomeSeller}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:text-amber-500 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Apply to Become a Partner Store</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
