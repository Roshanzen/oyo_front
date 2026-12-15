import React, { useEffect, useState } from 'react';
import { KeyRound, Loader2, RefreshCw, Settings, ShieldCheck, Upload, Wallet } from 'lucide-react';
import { authService } from '../../services/authService';
import { Language, SellerDashboardStats, SellerSettlementItem, Vendor } from '../../types';

interface SellerSettingsTabProps {
  effectiveVendor: Vendor;
  dashboardStats: SellerDashboardStats | null;
  settlements: SellerSettlementItem[];
  storeOnline: boolean;
  setStoreOnline: React.Dispatch<React.SetStateAction<boolean>>;
  openTime: string;
  setOpenTime: (v: string) => void;
  closeTime: string;
  setCloseTime: (v: string) => void;
  storeEta: string;
  setStoreEta: (v: string) => void;
  storeDesc: string;
  setStoreDesc: (v: string) => void;
  storeLogoUrl: string;
  storeCoverUrl: string;
  uploadingStoreLogo: boolean;
  uploadingStoreCover: boolean;
  savingStore: boolean;
  language: Language;
  formatPrice: (n: number) => string;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCoverUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSaveStore: (e: React.FormEvent) => void;
}

const inputCls =
  'w-full h-10 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors';

export default function SellerSettingsTab({
  effectiveVendor,
  dashboardStats,
  settlements = [],
  storeOnline,
  setStoreOnline,
  openTime,
  setOpenTime,
  closeTime,
  setCloseTime,
  storeEta,
  setStoreEta,
  storeDesc,
  setStoreDesc,
  storeLogoUrl,
  storeCoverUrl,
  uploadingStoreLogo,
  uploadingStoreCover,
  savingStore,
  language,
  formatPrice,
  onLogoUpload,
  onCoverUpload,
  onSaveStore,
}: SellerSettingsTabProps) {
  const safeSettlements = Array.isArray(settlements) ? settlements : [];
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMessage, setPwMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [twoFaEnabled, setTwoFaEnabled] = useState(false);
  const [twoFaSecret, setTwoFaSecret] = useState('');
  const [twoFaCode, setTwoFaCode] = useState('');
  const [twoFaDisablePw, setTwoFaDisablePw] = useState('');
  const [twoFaLoading, setTwoFaLoading] = useState(false);
  const [twoFaMsg, setTwoFaMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    authService
      .getTwoFactorStatus('seller')
      .then((res) => {
        setTwoFaEnabled(Boolean(res.two_factor_enabled));
        if (res.secret) setTwoFaSecret(res.secret);
      })
      .catch(() => {});
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || newPassword.length < 8 || newPassword !== confirmPassword) {
      setPwMessage({ type: 'err', text: 'New password must be at least 8 characters and match confirmation.' });
      return;
    }
    setPwLoading(true);
    setPwMessage(null);
    try {
      const res = await authService.changePassword(
        {
          old_password: oldPassword,
          new_password: newPassword,
          confirm_new_password: confirmPassword,
        },
        'seller'
      );
      setPwMessage({ type: 'ok', text: res.message || 'Password updated successfully.' });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwMessage({ type: 'err', text: err instanceof Error ? err.message : 'Password change failed.' });
    } finally {
      setPwLoading(false);
    }
  };

  const handleSetup2FA = async () => {
    setTwoFaLoading(true);
    setTwoFaMsg(null);
    try {
      const res = await authService.setupTwoFactor('seller');
      setTwoFaSecret(res.secret);
      setTwoFaMsg({ type: 'ok', text: 'Secret key generated. Enter a 6-digit code from your authenticator app below.' });
    } catch (err) {
      setTwoFaMsg({ type: 'err', text: err instanceof Error ? err.message : 'Failed to initialize 2FA.' });
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFaCode.trim().length !== 6) {
      setTwoFaMsg({ type: 'err', text: 'Enter the 6-digit TOTP code.' });
      return;
    }
    setTwoFaLoading(true);
    setTwoFaMsg(null);
    try {
      const res = await authService.verifyTwoFactor(twoFaCode.trim(), 'seller');
      setTwoFaEnabled(Boolean(res.two_factor_enabled));
      setTwoFaCode('');
      setTwoFaMsg({ type: 'ok', text: res.message || 'Two-Factor Authentication enabled.' });
    } catch (err) {
      setTwoFaMsg({ type: 'err', text: err instanceof Error ? err.message : 'Invalid 2FA code.' });
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFaDisablePw) {
      setTwoFaMsg({ type: 'err', text: 'Enter your current password to disable 2FA.' });
      return;
    }
    setTwoFaLoading(true);
    setTwoFaMsg(null);
    try {
      const res = await authService.disableTwoFactor(twoFaDisablePw, 'seller');
      setTwoFaEnabled(Boolean(res.two_factor_enabled));
      setTwoFaDisablePw('');
      setTwoFaMsg({ type: 'ok', text: res.message || 'Two-Factor Authentication disabled.' });
    } catch (err) {
      setTwoFaMsg({ type: 'err', text: err instanceof Error ? err.message : 'Could not disable 2FA.' });
    } finally {
      setTwoFaLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans antialiased">
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
            <Settings className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
            {language === 'ne' ? 'पसल सञ्चालन सेटिङ' : 'Store Operating Settings'}
          </h2>
        </div>

        <form onSubmit={onSaveStore} className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
            <div>
              <span className="font-bold text-sm text-slate-900 block">
                {language === 'ne' ? 'पसल अनलाइन स्थिति' : 'Accepting Live Orders'}
              </span>
              <span className="text-xs text-slate-500">
                {storeOnline ? 'Online & visible to buyers' : 'Paused temporarily'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStoreOnline((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-colors ${
                storeOnline
                  ? 'bg-emerald-50 border-emerald-200 text-[#059669] hover:bg-emerald-100'
                  : 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
              }`}
            >
              {storeOnline ? 'Online' : 'Paused'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">Open Time</label>
              <input
                type="text"
                value={openTime ?? ''}
                onChange={(e) => setOpenTime(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">Close Time</label>
              <input
                type="text"
                value={closeTime ?? ''}
                onChange={(e) => setCloseTime(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">Dispatch ETA</label>
              <input
                type="text"
                value={storeEta ?? ''}
                onChange={(e) => setStoreEta(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F8FAFC] border-2 border-dashed border-slate-300">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">Store Logo</label>
              <div className="flex items-center gap-2.5">
                {storeLogoUrl && (
                  <img src={storeLogoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0" />
                )}
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#4F46E5] text-xs font-semibold text-slate-700 cursor-pointer shadow-2xs transition-colors">
                  {uploadingStoreLogo ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#059669]" /> : <Upload className="w-3.5 h-3.5 text-slate-500" />}
                  <span>{uploadingStoreLogo ? 'Uploading...' : 'Upload Logo'}</span>
                  <input type="file" accept="image/*" onChange={onLogoUpload} className="hidden" />
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">Store Cover Banner</label>
              <div className="flex items-center gap-2.5">
                {storeCoverUrl && (
                  <img src={storeCoverUrl} alt="Cover" className="w-14 h-10 rounded-xl object-cover border border-slate-200 shrink-0" />
                )}
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#4F46E5] text-xs font-semibold text-slate-700 cursor-pointer shadow-2xs transition-colors">
                  {uploadingStoreCover ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#059669]" /> : <Upload className="w-3.5 h-3.5 text-slate-500" />}
                  <span>{uploadingStoreCover ? 'Uploading...' : 'Upload Cover'}</span>
                  <input type="file" accept="image/*" onChange={onCoverUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1.5">Store Description</label>
            <textarea
              rows={3}
              value={storeDesc ?? ''}
              onChange={(e) => setStoreDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={savingStore}
            className="h-10 px-5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-xs cursor-pointer shadow-2xs transition-colors"
          >
            {savingStore ? 'Saving...' : 'Save Store Profile'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
            <Wallet className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
            {language === 'ne' ? 'भुक्तानी र सेटलमेन्ट इतिहास' : 'Settlements & Commission Ledger'}
          </h2>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 text-sm flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">Platform Commission Rate</span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700 tabular-nums">
            {dashboardStats?.commission_rate ?? effectiveVendor.commission_rate ?? 10}%
          </span>
        </div>

        {safeSettlements.length === 0 ? (
          <div className="text-sm font-medium text-slate-500 py-10 text-center rounded-2xl bg-[#F8FAFC] border border-dashed border-slate-300">
            {language === 'ne'
              ? 'अझै कुनै सेटलमेन्ट भुक्तानी जारी भएको छैन।'
              : 'No payout settlements issued yet. Completed deliveries accrue in your ledger balance.'}
          </div>
        ) : (
          <div className="space-y-3">
            {safeSettlements.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 hover:border-indigo-300/80 transition-colors flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-bold text-slate-900 block tabular-nums">Net Payout: {formatPrice(s.netPayout)}</span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    Gross {formatPrice(s.grossSales)} · Fee {formatPrice(s.commissionTotal)}
                  </span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                    s.status === 'paid'
                      ? 'bg-emerald-50 border-emerald-200 text-[#059669]'
                      : 'bg-amber-50 border-amber-200 text-amber-700'
                  }`}
                >
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Change Merchant Password */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
            <KeyRound className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-slate-900">Change Account Password</h2>
            <p className="text-xs text-slate-500">Update your merchant login credentials regularly.</p>
          </div>
        </div>

        {pwMessage && (
          <div
            className={`p-3 rounded-xl text-xs font-medium border ${
              pwMessage.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {pwMessage.text}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">Current Password</label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className={inputCls}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputCls}
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={pwLoading}
            className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {pwLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Update Password</span>
          </button>
        </form>
      </div>

      {/* Two-Factor Authentication (2FA) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-slate-900">Two-Factor Authentication (2FA)</h2>
              <p className="text-xs text-slate-500">Protect payouts and store settings with TOTP codes.</p>
            </div>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
              twoFaEnabled
                ? 'bg-emerald-50 border-emerald-200 text-[#059669]'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            {twoFaEnabled ? 'Enabled' : 'Disabled'}
          </span>
        </div>

        {twoFaMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-medium border ${
              twoFaMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {twoFaMsg.text}
          </div>
        )}

        {twoFaEnabled ? (
          <form onSubmit={handleDisable2FA} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">
                Confirm Current Password to Disable 2FA
              </label>
              <input
                type="password"
                value={twoFaDisablePw}
                onChange={(e) => setTwoFaDisablePw(e.target.value)}
                className={inputCls}
                placeholder="Enter password"
              />
            </div>
            <button
              type="submit"
              disabled={twoFaLoading}
              className="h-10 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {twoFaLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Disable 2FA</span>
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            {!twoFaSecret ? (
              <button
                type="button"
                onClick={handleSetup2FA}
                disabled={twoFaLoading}
                className="h-10 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {twoFaLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Generate 2FA Secret Key</span>
              </button>
            ) : (
              <form onSubmit={handleVerify2FA} className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-slate-500 block mb-1">Authenticator Setup Key (Base32):</span>
                  <code className="font-mono font-bold text-slate-900 select-all">{twoFaSecret}</code>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Enter 6-digit Verification Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={twoFaCode}
                    onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className={inputCls}
                  />
                </div>
                <button
                  type="submit"
                  disabled={twoFaLoading}
                  className="h-10 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {twoFaLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Verify &amp; Enable 2FA</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
