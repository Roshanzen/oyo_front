import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Lock, Mail, ShieldCheck, Store, KeyRound, Sparkles, Eye, EyeOff, Smartphone } from 'lucide-react';
import { TranslatorFn } from '../../i18n';
import { Language } from '../../types';
import SellerForgotPasswordPanel from './SellerForgotPasswordPanel';

interface SellerAuthViewProps {
  loginLoading: boolean;
  customStoreId: string;
  customPassword: string;
  customLoginError?: string | null;
  customLoginErrorCode?: string | null;
  language: Language;
  t: TranslatorFn;
  onCustomLogin: (e: React.FormEvent, opts?: { rememberMe?: boolean; otpCode?: string }) => void;
  onChangeStoreId: (val: string) => void;
  onChangePassword: (val: string) => void;
  onOpenBecomeSeller: () => void;
}

export default function SellerAuthView({
  loginLoading,
  customStoreId,
  customPassword,
  customLoginError,
  customLoginErrorCode,
  t,
  onCustomLogin,
  onChangeStoreId,
  onChangePassword,
  onOpenBecomeSeller,
}: SellerAuthViewProps) {
  const [showForgotNotice, setShowForgotNotice] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [otpCode, setOtpCode] = useState('');

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900 py-8 px-4 sm:px-6 lg:px-10 font-sans antialiased flex flex-col justify-center items-center">
      <div className="w-full max-w-xl mx-auto">
        {/* Top Navigation */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-200/80 mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('seller.backCustomer')}</span>
          </Link>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#059669] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('slogin.hub')}</span>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#059669] flex items-center justify-center text-white mx-auto mb-4 shadow-sm shadow-emerald-600/20">
            <Store className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t('seller.portalTitle')}
          </h1>
          <p className="mt-2 text-slate-500 text-sm max-w-md mx-auto">
            {t('seller.portalSub')}
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-1.5 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#059669]" />
            <span>{t('seller.accountLogin')}</span>
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Enter your authorized merchant credentials to access your store inventory, orders, and sales analytics.
          </p>

          {/* Error Banner */}
          {customLoginError && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  {customLoginErrorCode === 'CUSTOMER_ACCOUNT_ONLY' && (
                    <p className="font-bold text-amber-900 mb-1">
                      Customer Account Detected
                    </p>
                  )}
                  {customLoginErrorCode === 'APPLICATION_PENDING_REVIEW' && (
                    <p className="font-bold text-amber-900 mb-1">
                      Seller Application Under Review
                    </p>
                  )}
                  {customLoginErrorCode === 'ACCOUNT_AWAITING_ACTIVATION' && (
                    <p className="font-bold text-amber-900 mb-1">
                      Store Approved — Activation Pending
                    </p>
                  )}
                  <p className="font-medium leading-relaxed">{customLoginError}</p>
                </div>
              </div>

              {customLoginErrorCode === 'APPLICATION_PENDING_REVIEW' ? (
                <Link
                  to={`/seller/track?id=${encodeURIComponent(customStoreId.trim())}`}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Track Application Status</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : customLoginErrorCode === 'ACCOUNT_AWAITING_ACTIVATION' ? (
                <Link
                  to={`/seller/track?id=${encodeURIComponent(customStoreId.trim())}`}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Check Status &amp; Activation Link</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <div className="space-y-2">
                  <Link
                    to="/become-seller"
                    className="w-full py-2.5 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Apply to Become a Partner Store</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  {customLoginErrorCode === 'CUSTOMER_ACCOUNT_ONLY' && (
                    <Link
                      to="/"
                      className="w-full py-2 px-3 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-800 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Return to Customer Shopping</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Interactive Forgot Password Panel */}
          {showForgotNotice ? (
            <SellerForgotPasswordPanel
              defaultIdentifier={customStoreId}
              onClose={() => setShowForgotNotice(false)}
            />
          ) : (
          <form
            onSubmit={(e) => onCustomLogin(e, { rememberMe, otpCode })}
            autoComplete="off"
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="merchant-store-identifier"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Store Username / ID (or Email / Phone)
              </label>
              <div className="relative">
                <input
                  id="merchant-store-identifier"
                  name="merchant_identifier"
                  type="text"
                  value={customStoreId ?? ''}
                  onChange={(e) => onChangeStoreId(e.target.value)}
                  placeholder="Enter your registered store ID, email, or phone"
                  required
                  autoComplete="off"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Sign in with your chosen store username, store ID, email, or phone.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="merchant-secret-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {t('seller.passwordLabel')}
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotNotice(true)}
                  className="text-xs font-medium text-[#059669] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="merchant-secret-password"
                  name="merchant_password"
                  type={showPassword ? 'text' : 'password'}
                  value={customPassword ?? ''}
                  onChange={(e) => onChangePassword(e.target.value)}
                  placeholder="Enter your seller password"
                  required
                  autoComplete="off"
                  className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#F8FAFC] border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {(customLoginErrorCode === 'TWO_FACTOR_REQUIRED' || otpCode.length > 0) && (
              <div>
                <label
                  htmlFor="merchant-otp-code"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Authenticator 2FA Code (6 digits)
                </label>
                <div className="relative">
                  <input
                    id="merchant-otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit authenticator code"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-emerald-50/70 border border-emerald-300 text-slate-900 placeholder-slate-400 text-sm tracking-widest font-mono focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                  />
                  <Smartphone className="w-4 h-4 text-[#059669] absolute left-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#059669] focus:ring-[#059669]"
                />
                <span>Remember me for 30 days</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full h-11 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-sm shadow-2xs transition-all cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              {loginLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{t('seller.enterDashboard')}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
          )}

          {/* Become a Seller Link */}
          <div className="mt-8 pt-6 border-t border-slate-100 text-center space-y-2">
            <p className="text-xs text-slate-500">
              {t('seller.wantToSell')}
            </p>
            <button
              type="button"
              onClick={onOpenBecomeSeller}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:text-amber-700 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('seller.applyPartner')}</span>
            </button>
          </div>
        </div>

        {/* Security Footer & Vendor Privacy Policy */}
        <div className="text-center text-xs text-slate-500 mt-6 space-y-1">
          <p>Protected by OyoPasal Multi-Factor Authentication &amp; RSA-256 JWT Encryption.</p>
          <p>
            By accessing the Merchant Portal, you agree to the{' '}
            <Link
              to="/vendor/privacy-policy"
              className="text-[#059669] hover:underline font-medium"
            >
              Vendor Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
