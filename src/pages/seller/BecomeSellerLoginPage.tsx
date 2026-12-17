import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  FileCheck2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Store,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../../context';
import SellerForgotPasswordPanel from '../../components/seller/SellerForgotPasswordPanel';

export default function BecomeSellerLoginPage() {
  const navigate = useNavigate();
  const { loginAsSeller, showToast } = useApp();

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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      const msg = 'Please enter your store email, mobile number, or username and password.';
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
      navigate('/seller');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Seller sign in failed. Please verify your credentials.';
      setLoginError(msg);
      setErrorCode((err as any)?.code || (err as any)?.error?.code || null);
      setErrorDetails((err as any)?.data || (err as any)?.error || null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#F8FAFC] dark:bg-[#0B1120] py-10 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-[#059669] dark:hover:text-emerald-400"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#059669] dark:text-emerald-400 text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Seller Portal Access</span>
          </span>
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800 text-[#059669] dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Seller Portal Login
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Sign in with your authorized merchant account to manage your store.
              </p>
            </div>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 text-xs font-medium space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>{loginError}</span>
              </div>
              {errorCode === 'VENDOR_PENDING_APPROVAL' && (
                <button
                  type="button"
                  onClick={() => {
                    const trackRef = errorDetails?.application_number || identifier.trim();
                    navigate(trackRef ? `/seller/track?id=${encodeURIComponent(trackRef)}` : '/seller/track');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[11px] cursor-pointer"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>Check Approval Status</span>
                </button>
              )}
            </div>
          )}

          {showForgotNotice && (
            <SellerForgotPasswordPanel
              defaultIdentifier={identifier}
              onClose={() => setShowForgotNotice(false)}
            />
          )}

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
                  placeholder="Enter your password"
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

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <Link
              to="/seller/apply"
              className="inline-flex items-center gap-1.5 font-bold text-[#059669] dark:text-emerald-400 hover:underline"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>New Store? Apply for Seller Account</span>
            </Link>
            <Link
              to="/seller/track"
              className="font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:underline"
            >
              Track Application
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
