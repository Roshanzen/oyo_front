import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Download,
  FileText,
  Landmark,
  Loader2,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import { sellerService } from '../../services/sellerService';
import { Product, SellerBankDetails, SellerWithdrawalsResponse } from '../../types';

interface SellerEarningsTabProps {
  formatPrice: (n: number) => string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  sellerProducts?: Product[];
}

export default function SellerEarningsTab({
  formatPrice,
  showToast,
}: SellerEarningsTabProps) {
  const [data, setData] = useState<SellerWithdrawalsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawRemarks, setWithdrawRemarks] = useState('');
  const [submittingWithdraw, setSubmittingWithdraw] = useState(false);

  const [bankForm, setBankForm] = useState<SellerBankDetails>({
    bank_name: '',
    bank_account_name: '',
    bank_account_number: '',
    bank_branch: '',
    pan_vat_number: '',
  });
  const [savingBank, setSavingBank] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await sellerService.getSellerWithdrawals();
      setData(res);
      if (res?.bank) {
        setBankForm({
          bank_name: res.bank.bank_name || '',
          bank_account_name: res.bank.bank_account_name || '',
          bank_account_number: res.bank.bank_account_number || '',
          bank_branch: res.bank.bank_branch || '',
          pan_vat_number: res.bank.pan_vat_number || '',
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load earnings & payout ledger.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRequestWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawAmount);
    if (!amount || amount <= 0) {
      showToast('Enter a valid withdrawal amount.', 'error');
      return;
    }
    setSubmittingWithdraw(true);
    try {
      const res = await sellerService.requestSellerWithdrawal({
        amount,
        remarks: withdrawRemarks.trim(),
        bank_name: bankForm.bank_name,
        bank_account_name: bankForm.bank_account_name,
        bank_account_number: bankForm.bank_account_number,
        bank_branch: bankForm.bank_branch,
      });
      showToast(res.message || 'Withdrawal request submitted.', 'success');
      setWithdrawAmount('');
      setWithdrawRemarks('');
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Withdrawal request failed.', 'error');
    } finally {
      setSubmittingWithdraw(false);
    }
  };

  const handleSaveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBank(true);
    try {
      const res = await sellerService.updateSellerBankDetails(bankForm);
      showToast(res.message || 'Bank & Tax details updated.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update bank details.', 'error');
    } finally {
      setSavingBank(false);
    }
  };

  const m = data?.metrics;

  return (
    <div className="space-y-6 font-sans antialiased">
      {/* Header */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Earnings, Withdrawals &amp; Settlement Report</h2>
            <p className="text-xs text-slate-500">
              Track net revenue, platform commissions, VAT estimates, and request payouts to your bank.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() =>
              sellerService
                .downloadFinancialStatement('pdf')
                .catch((e) => showToast(e?.message || 'PDF download failed', 'error'))
            }
            className="px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Download Statement (PDF)</span>
          </button>
          <button
            type="button"
            onClick={() =>
              sellerService
                .downloadFinancialStatement('csv')
                .catch((e) => showToast(e?.message || 'CSV download failed', 'error'))
            }
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV Export</span>
          </button>
          <button
            type="button"
            onClick={loadData}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            title="Refresh Ledger"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#059669]' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={loadData} className="underline font-bold cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        {[
          { label: 'Total Revenue', val: formatPrice(m?.total_revenue ?? 0), accent: 'text-slate-900' },
          { label: 'Total Commission', val: formatPrice(m?.total_commission ?? 0), accent: 'text-amber-700' },
          { label: 'Net Earnings', val: formatPrice(m?.net_earnings ?? 0), accent: 'text-[#059669]' },
          { label: 'Withdrawable Balance', val: formatPrice(m?.withdrawable_balance ?? 0), accent: 'text-emerald-700' },
          { label: 'Pending Payouts', val: formatPrice(m?.pending_payment ?? 0), accent: 'text-sky-700' },
          { label: 'Est. VAT (13%)', val: formatPrice(m?.vat_estimate ?? 0), accent: 'text-slate-700' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] font-semibold text-slate-500 block">{card.label}</span>
            <strong className={`text-base sm:text-lg font-extrabold tabular-nums mt-1 block ${card.accent}`}>
              {card.val}
            </strong>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Withdrawal Form */}
        <form onSubmit={handleRequestWithdrawal} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Landmark className="w-4 h-4 text-[#059669]" />
              <span>Request Payout Withdrawal</span>
            </h3>
            <span className="text-xs font-bold text-[#059669] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full tabular-nums">
              Available: {formatPrice(m?.withdrawable_balance ?? 0)}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Withdrawal Amount (NPR)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="Enter amount up to withdrawable balance"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Remarks / Settlement Note</label>
              <input
                type="text"
                value={withdrawRemarks}
                onChange={(e) => setWithdrawRemarks(e.target.value)}
                placeholder="Weekly bank settlement"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingWithdraw || loading}
            className="w-full py-2.5 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {submittingWithdraw && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Submit Withdrawal Request</span>
          </button>
        </form>

        {/* Bank & PAN/VAT Form */}
        <form onSubmit={handleSaveBankDetails} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#059669]" />
              <span>Bank Account &amp; PAN / VAT Tax Information</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Bank Name</label>
              <input
                type="text"
                value={bankForm.bank_name}
                onChange={(e) => setBankForm((p) => ({ ...p, bank_name: e.target.value }))}
                placeholder="e.g. Nabil Bank"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Branch</label>
              <input
                type="text"
                value={bankForm.bank_branch}
                onChange={(e) => setBankForm((p) => ({ ...p, bank_branch: e.target.value }))}
                placeholder="e.g. New Road, Kathmandu"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Account Holder Name</label>
              <input
                type="text"
                value={bankForm.bank_account_name}
                onChange={(e) => setBankForm((p) => ({ ...p, bank_account_name: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Account Number</label>
              <input
                type="text"
                value={bankForm.bank_account_number}
                onChange={(e) => setBankForm((p) => ({ ...p, bank_account_number: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">PAN / VAT Registration Number</label>
              <input
                type="text"
                value={bankForm.pan_vat_number}
                onChange={(e) => setBankForm((p) => ({ ...p, pan_vat_number: e.target.value }))}
                placeholder="e.g. 609812345"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingBank}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {savingBank ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>Save Bank &amp; Tax Details</span>
          </button>
        </form>
      </div>

      {/* Withdrawal & Settlement History */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
        <h3 className="text-sm font-extrabold text-slate-900">Withdrawal Requests &amp; Payout History</h3>
        {loading && !data ? (
          <p className="text-xs text-slate-500 py-6 text-center">Loading payment history...</p>
        ) : (data?.withdrawals?.length ?? 0) === 0 && (data?.settlements?.length ?? 0) === 0 ? (
          <p className="text-xs text-slate-500 py-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200">
            No withdrawal requests or settlements recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Reference #</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.withdrawals || []).map((w) => (
                  <tr key={w.id}>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{w.request_number}</td>
                    <td className="py-2.5 px-3 text-slate-600">Withdrawal Request</td>
                    <td className="py-2.5 px-3 font-bold tabular-nums text-slate-900">{formatPrice(w.amount)}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        {w.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{new Date(w.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {(data?.settlements || []).map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{s.settlement_number}</td>
                    <td className="py-2.5 px-3 text-slate-600">Order Settlement</td>
                    <td className="py-2.5 px-3 font-bold tabular-nums text-[#059669]">{formatPrice(s.net_payout)}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {s.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{new Date(s.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
