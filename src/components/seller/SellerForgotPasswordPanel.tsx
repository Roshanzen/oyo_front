import React, { useState } from 'react';
import { KeyRound, Loader2, CheckCircle2, X } from 'lucide-react';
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
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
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
      if (res.uidb64) setUidb64(res.uidb64);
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
    if (!uidb64.trim() || !token.trim() || newPassword.length < 8) {
      setError('Enter the verification token and a new password (min 8 characters).');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await authService.confirmPasswordReset({
        uidb64: uidb64.trim(),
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
    <div className="mb-5 p-4 rounded-xl bg-sky-50 border border-sky-200 text-slate-800 text-xs space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-sky-900">
          <KeyRound className="w-4 h-4 text-sky-700" />
          <span>Reset Merchant Password</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-700 cursor-pointer p-0.5"
          aria-label="Close password reset"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
          {error}
        </div>
      )}

      {message && step !== 'request' && (
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={handleRequestReset} className="space-y-2.5">
          <p className="text-slate-600 leading-relaxed">
            Enter your registered email, store username, or phone number to receive a reset token.
          </p>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Email, username, or phone"
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-3 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Send Reset Instructions</span>
          </button>
        </form>
      )}

      {step === 'confirm' && (
        <form onSubmit={handleConfirmReset} className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={uidb64}
              onChange={(e) => setUidb64(e.target.value)}
              placeholder="Reset UID"
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-emerald-500"
            />
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Verification token"
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 characters)"
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-3 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Confirm New Password</span>
          </button>
        </form>
      )}

      {step === 'done' && (
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2 px-3 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
        >
          Back to Merchant Login
        </button>
      )}
    </div>
  );
}
