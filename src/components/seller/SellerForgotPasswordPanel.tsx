import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Loader2, X } from 'lucide-react';
import { authService } from '../../services/authService';

interface SellerForgotPasswordPanelProps {
  defaultIdentifier?: string;
  onClose: () => void;
}

export default function SellerForgotPasswordPanel({
  defaultIdentifier = '',
  onClose,
}: SellerForgotPasswordPanelProps) {
  const [step, setStep] = useState<'request' | 'confirm' | 'done'>('request');
  const [identifier, setIdentifier] = useState(defaultIdentifier);
  const [uidb64, setUidb64] = useState('');
  const [uidEditable, setUidEditable] = useState(false);
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please enter your store email, username, or phone.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await authService.requestPasswordReset(identifier.trim());
      setMessage(res.message || 'Password reset instructions have been sent.');
      if (res.uidb64) {
        setUidb64(res.uidb64);
        setUidEditable(false);
      } else {
        setUidb64(identifier.trim());
        setUidEditable(false);
      }
      if (res.reset_token) setToken(res.reset_token);
      setStep('confirm');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process reset request.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedUid = (uidb64 || identifier).trim();
    if (!resolvedUid || !token.trim() || newPassword.length < 8) {
      setError('Enter the verification token and a new password (min 8 characters).');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await authService.confirmPasswordReset({
        uidb64: resolvedUid,
        token: token.trim(),
        new_password: newPassword,
      });
      setMessage(res.message || 'Password reset successfully. You may sign in now.');
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired reset token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
          <KeyRound className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
          <span>Reset Merchant Password</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer p-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
          aria-label="Close password reset"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 font-medium">
          {error}
        </div>
      )}

      {message && step !== 'request' && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-300 font-medium flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          <span>{message}</span>
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={handleRequestReset} className="space-y-3">
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Enter your registered email, store username, or phone number to receive password reset instructions.
          </p>
          <div>
            <label htmlFor="seller-reset-identifier-input" className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              Registered Email, Username, or Phone
            </label>
            <input
              id="seller-reset-identifier-input"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="store@example.com, username, or 98XXXXXXXX"
              className="w-full h-10 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#059669]"
            />
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Send Reset Instructions</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </button>
          </div>
        </form>
      )}

      {step === 'confirm' && (
        <form onSubmit={handleConfirmReset} className="space-y-3">
          <div className="flex flex-col gap-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="seller-reset-uid" className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                  Registered Email / Reset UID
                </label>
                <button
                  type="button"
                  onClick={() => setUidEditable((prev) => !prev)}
                  className="text-[11px] font-semibold text-[#059669] dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  {uidEditable ? 'Lock field' : 'Edit / Paste UID'}
                </button>
              </div>
              <input
                id="seller-reset-uid"
                type="text"
                value={uidb64}
                disabled={!uidEditable}
                onChange={(e) => setUidb64(e.target.value)}
                placeholder="Email or Reset UID"
                className="w-full h-10 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 disabled:bg-slate-100 dark:disabled:bg-slate-800/50 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#059669]"
              />
            </div>

            <div>
              <label htmlFor="seller-reset-token" className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                Verification Token
              </label>
              <input
                id="seller-reset-token"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste verification token from your email"
                className="w-full h-10 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#059669]"
              />
            </div>

            <div>
              <label htmlFor="seller-reset-new-password" className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <input
                  id="seller-reset-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#059669]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-1"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Confirm New Password</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStep('request');
                setError(null);
              }}
              className="w-full py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Resend / Change Email</span>
            </button>
          </div>
        </form>
      )}

      {step === 'done' && (
        <button
          type="button"
          onClick={onClose}
          className="w-full h-10 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm cursor-pointer transition-colors"
        >
          Back to Merchant Login
        </button>
      )}
    </div>
  );
}
