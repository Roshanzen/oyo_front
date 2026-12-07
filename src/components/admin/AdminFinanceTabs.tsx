import React from 'react';
import { Download } from 'lucide-react';
import { adminService } from '../../services';
import {
  AdminPaymentItem,
  AdminRefundItem,
  AdminSettlementItem,
  AdminVendorBalance,
} from '../../types';

interface AdminPaymentsTabProps {
  paymentsList: AdminPaymentItem[];
  loading: boolean;
  formatPrice: (n: number) => string;
}

export function AdminPaymentsTab({ paymentsList, loading, formatPrice }: AdminPaymentsTabProps) {
  const totalVolume = paymentsList.reduce((acc, p) => acc + Number(p.amount || 0), 0);
  const paidCount = paymentsList.filter((p) => p.status === 'paid').length;
  const pendingCount = paymentsList.filter((p) => p.status !== 'paid' && p.status !== 'refunded').length;
  const refundedCount = paymentsList.filter((p) => p.status === 'refunded').length;

  return (
    <div className="space-y-4 font-sans antialiased">
      {/* Financial Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Total Ledger Volume</span>
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">
            {formatPrice(totalVolume)}
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Paid Transactions</span>
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#059669] tabular-nums">
            {paidCount}
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Pending / COD</span>
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-amber-600 tabular-nums">
            {pendingCount}
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Refunded</span>
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-rose-600 tabular-nums">
            {refundedCount}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 overflow-x-auto">
        {loading ? (
          <p className="text-center py-10 text-sm font-medium text-slate-500">Loading payment transactions...</p>
        ) : paymentsList.length === 0 ? (
          <p className="text-center py-10 text-sm font-medium text-slate-500">No payment transactions recorded yet.</p>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600 font-semibold text-xs">
                <th className="py-3 px-3">Order</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Method</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Gateway Ref</th>
                <th className="py-3 px-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paymentsList.map((pay) => (
                <tr key={pay.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3 font-semibold text-slate-900 tabular-nums">{pay.order_number}</td>
                  <td className="py-3 px-3 text-slate-600">{pay.customer_name}</td>
                  <td className="py-3 px-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-semibold text-[#059669]">
                      {pay.method}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-[#059669] tabular-nums">{formatPrice(pay.amount)}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                        pay.status === 'paid'
                          ? 'bg-emerald-50 border-emerald-200 text-[#059669]'
                          : pay.status === 'refunded'
                          ? 'bg-rose-50 border-rose-200 text-rose-600'
                          : 'bg-amber-50 border-amber-200 text-amber-700'
                      }`}
                    >
                      {pay.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-500">{pay.gateway_ref_id || '-'}</td>
                  <td className="py-3 px-3 text-xs text-slate-500 tabular-nums">
                    {pay.created_at ? new Date(pay.created_at).toLocaleString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

interface AdminRefundsTabProps {
  refunds: AdminRefundItem[];
  formatPrice: (n: number) => string;
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function AdminRefundsTab({ refunds, formatPrice, onRefresh, showToast }: AdminRefundsTabProps) {
  return (
    <div className="space-y-3 font-sans antialiased">
      {refunds.length === 0 ? (
        <div className="p-10 text-center text-sm font-medium text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          No refund requests submitted.
        </div>
      ) : (
        refunds.map((rf) => (
          <div
            key={rf.id}
            className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm text-slate-900 tabular-nums">
                  {rf.order_number} · {formatPrice(rf.amount)}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${
                    rf.status === 'processed'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : rf.status === 'rejected'
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-amber-50 border-amber-200 text-amber-700'
                  }`}
                >
                  Status: {rf.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {rf.customer_name} — {rf.reason}
              </p>
            </div>
            {rf.status === 'requested' && (
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.updateAdminRefund(rf.id, 'processed', 'Approved & processed by Admin');
                    showToast('Refund processed', 'success');
                    onRefresh();
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  Approve &amp; Process
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.updateAdminRefund(rf.id, 'rejected', 'Rejected after review');
                    showToast('Refund rejected', 'info');
                    onRefresh();
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

interface AdminSettlementsTabProps {
  vendorBalances: AdminVendorBalance[];
  settlements: AdminSettlementItem[];
  formatPrice: (n: number) => string;
  onExportCsv: () => void;
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function AdminSettlementsTab({
  vendorBalances,
  settlements,
  formatPrice,
  onExportCsv,
  onRefresh,
  showToast,
}: AdminSettlementsTabProps) {
  return (
    <div className="space-y-6 font-sans antialiased">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">Vendor Balances &amp; Settlement Payouts</h2>
        <button
          type="button"
          onClick={onExportCsv}
          className="h-9 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#059669]" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {vendorBalances.map((vb) => (
          <div
            key={vb.vendor_id}
            className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <span className="font-bold text-sm text-slate-900 block truncate">{vb.vendor_name}</span>
              <span className="text-xs text-slate-500 tabular-nums block mt-0.5">
                Gross {formatPrice(vb.gross_sales)} · Commission ({vb.commission_rate}%) {formatPrice(vb.commission)}
              </span>
              <span className="text-sm font-bold text-[#059669] tabular-nums block mt-1">
                Unsettled Balance: {formatPrice(vb.net_balance)}
              </span>
            </div>
            <button
              type="button"
              disabled={vb.net_balance <= 0}
              onClick={async () => {
                await adminService.generateSettlement(vb.vendor_id);
                showToast(`Settlement generated for ${vb.vendor_name}`, 'success');
                onRefresh();
              }}
              className="px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-40 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer shrink-0"
            >
              Generate Payout
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-2.5">
        {settlements.map((s) => (
          <div
            key={s.id}
            className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between gap-3 text-sm"
          >
            <div>
              <span className="font-bold text-slate-900 tabular-nums">
                {s.vendor_name} · Net {formatPrice(s.netPayout)}
              </span>
              <span className="text-xs text-slate-500 block mt-0.5">
                Status: {s.status} {s.payoutReference ? `· Ref: ${s.payoutReference}` : ''}
              </span>
            </div>
            {s.status === 'pending' && (
              <button
                type="button"
                onClick={async () => {
                  await adminService.paySettlement(s.id);
                  showToast('Settlement marked PAID & ledger updated', 'success');
                  onRefresh();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer shrink-0"
              >
                Mark Paid
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
