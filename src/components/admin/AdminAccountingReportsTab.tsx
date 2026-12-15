import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Download, FileSpreadsheet, FileText, Loader2, PlusCircle, RefreshCw } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { AdminAccountingOverviewResponse } from '../../types';

interface AdminAccountingReportsTabProps {
  formatPrice: (n: number) => string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

type AccountingSubTab = 'pnl' | 'balance_sheet' | 'cash_flow' | 'reconciliation' | 'expenses' | 'audit';

export default function AdminAccountingReportsTab({
  formatPrice,
  showToast,
}: AdminAccountingReportsTabProps) {
  const [subTab, setSubTab] = useState<AccountingSubTab>('pnl');
  const [overview, setOverview] = useState<AdminAccountingOverviewResponse | null>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [bankEntries, setBankEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [expTitle, setExpTitle] = useState('');
  const [expCat, setExpCat] = useState('OPERATIONAL');
  const [expAmount, setExpAmount] = useState('');
  const [savingExp, setSavingExp] = useState(false);

  const [bankName, setBankName] = useState('');
  const [bankRef, setBankRef] = useState('');
  const [bankAmt, setBankAmt] = useState('');
  const [bankStatus, setBankStatus] = useState('PENDING');
  const [savingBank, setSavingBank] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, exp, bank] = await Promise.all([
        adminService.getAdminAccountingOverview(),
        adminService.getAdminExpenses(),
        adminService.getAdminBankReconciliation(),
      ]);
      setOverview(ov);
      setExpenses(exp.results || []);
      setBankEntries(bank.results || []);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load financial accounting data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || Number(expAmount) <= 0) return;
    setSavingExp(true);
    try {
      await adminService.createAdminExpense({
        title: expTitle.trim(),
        category: expCat,
        amount: Number(expAmount),
      });
      setExpTitle('');
      setExpAmount('');
      showToast('Expense recorded in general ledger', 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add expense', 'error');
    } finally {
      setSavingExp(false);
    }
  };

  const handleAddBankEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim() || !bankRef.trim() || Number(bankAmt) <= 0) return;
    setSavingBank(true);
    try {
      await adminService.createAdminBankReconciliation({
        bank_name: bankName.trim(),
        reference: bankRef.trim(),
        amount: Number(bankAmt),
        status: bankStatus,
      });
      setBankName('');
      setBankRef('');
      setBankAmt('');
      showToast('Bank reconciliation entry added', 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add bank entry', 'error');
    } finally {
      setSavingBank(false);
    }
  };

  const k = overview?.kpis || {};

  return (
    <div className="space-y-5 font-sans antialiased">
      {/* Header + Export Buttons */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Finance, COGS &amp; Full Accounting Ledger</h2>
            <p className="text-xs text-slate-500">
              P&amp;L, Balance Sheet, Daily Cash Flow, Tax/VAT, eSewa/Khalti/COD &amp; Bank Reconciliation.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => adminService.downloadAdminAccountingExport('pnl', 'pdf').catch((e) => showToast(e?.message || 'PDF failed', 'error'))}
            className="h-9 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>P&amp;L (PDF)</span>
          </button>
          <button
            type="button"
            onClick={() => adminService.downloadAdminAccountingExport('balance_sheet', 'xlsx').catch((e) => showToast(e?.message || 'Excel export failed', 'error'))}
            className="h-9 px-3 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669]" />
            <span>Balance Sheet (XLSX)</span>
          </button>
          <button
            type="button"
            onClick={() => adminService.downloadAdminAccountingExport('tax_vat', 'csv').catch((e) => showToast(e?.message || 'CSV export failed', 'error'))}
            className="h-9 px-3 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Tax/VAT (CSV)</span>
          </button>
          <button
            type="button"
            onClick={loadAll}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#059669]' : ''}`} />
          </button>
        </div>
      </div>

      {/* 12 Accounting KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Revenue', val: formatPrice(k.total_revenue ?? 0) },
          { label: 'Gross Sales', val: formatPrice(k.gross_sales ?? 0) },
          { label: 'Net Sales', val: formatPrice(k.net_sales ?? 0) },
          { label: 'Cost of Goods (COGS)', val: formatPrice(k.cogs ?? 0) },
          { label: 'Gross Profit', val: formatPrice(k.gross_profit ?? 0) },
          { label: 'Net Profit', val: formatPrice(k.net_profit ?? 0) },
          { label: 'Commission Revenue', val: formatPrice(k.commission_revenue ?? 0) },
          { label: 'Delivery Revenue', val: formatPrice(k.delivery_revenue ?? 0) },
          { label: 'Vendor Payables', val: formatPrice(k.vendor_payables ?? 0) },
          { label: 'Vendor Payouts', val: formatPrice(k.vendor_payouts ?? 0) },
          { label: 'Rider Payments', val: formatPrice(k.rider_payments ?? 0) },
          { label: 'Refunds & Discounts', val: formatPrice((k.customer_refunds ?? 0) + (k.discounts_coupons ?? 0)) },
        ].map((item) => (
          <div key={item.label} className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] font-semibold text-slate-500 block">{item.label}</span>
            <strong className="text-sm font-extrabold font-mono tabular-nums text-slate-900 mt-1 block">
              {item.val}
            </strong>
          </div>
        ))}
      </div>

      {/* Statement Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'pnl', label: 'Profit & Loss (P&L)' },
          { id: 'balance_sheet', label: 'Balance Sheet' },
          { id: 'cash_flow', label: 'Daily Cash Flow' },
          { id: 'reconciliation', label: 'Gateways, COD & Bank Reconciliation' },
          { id: 'expenses', label: 'Income & Expenses' },
          { id: 'audit', label: 'Financial Audit Logs' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as AccountingSubTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              subTab === t.id
                ? 'bg-[#059669] text-white border-[#059669]'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* P&L */}
      {subTab === 'pnl' && overview?.pnl && (
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs text-xs space-y-2">
          <h3 className="text-sm font-extrabold text-slate-900 pb-2 border-b border-slate-100">
            Profit &amp; Loss Statement (P&amp;L)
          </h3>
          {Object.entries(overview.pnl).map(([key, val]) => (
            <div key={key} className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-600 font-medium capitalize">{key.replace(/_/g, ' ')}</span>
              <span className="font-mono tabular-nums font-bold text-slate-900">{formatPrice(val)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Balance Sheet */}
      {subTab === 'balance_sheet' && overview?.balance_sheet && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
            <h3 className="text-sm font-extrabold text-[#059669] pb-2 border-b border-slate-100">Assets</h3>
            {Object.entries(overview.balance_sheet.assets).map(([key, val]) => (
              <div key={key} className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-600 capitalize">{key.replace(/_/g, ' ')}</span>
                <span className="font-mono tabular-nums font-bold text-slate-900">{formatPrice(val)}</span>
              </div>
            ))}
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900 pb-2 border-b border-slate-100">Liabilities &amp; Equity</h3>
            {Object.entries(overview.balance_sheet.liabilities).map(([key, val]) => (
              <div key={key} className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-600 capitalize">{key.replace(/_/g, ' ')}</span>
                <span className="font-mono tabular-nums font-bold text-slate-900">{formatPrice(val)}</span>
              </div>
            ))}
            {Object.entries(overview.balance_sheet.equity).map(([key, val]) => (
              <div key={key} className="flex justify-between py-1.5 border-b border-slate-50">
                <span className="text-slate-600 capitalize">{key.replace(/_/g, ' ')}</span>
                <span className="font-mono tabular-nums font-bold text-[#059669]">{formatPrice(val)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cash Flow */}
      {subTab === 'cash_flow' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600 font-semibold">
                <th className="p-3.5">Date</th>
                <th className="p-3.5 text-right">Cash Inflow</th>
                <th className="p-3.5 text-right">Cash Outflow</th>
                <th className="p-3.5 text-right">Net Cash Flow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(overview?.daily_cash_flow || []).length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    No cash flow transactions recorded yet.
                  </td>
                </tr>
              ) : (
                overview?.daily_cash_flow.map((cf) => (
                  <tr key={cf.date}>
                    <td className="p-3.5 font-mono font-bold text-slate-800">{cf.date}</td>
                    <td className="p-3.5 text-right font-mono tabular-nums text-[#059669]">{formatPrice(cf.inflow)}</td>
                    <td className="p-3.5 text-right font-mono tabular-nums text-rose-600">{formatPrice(cf.outflow)}</td>
                    <td className="p-3.5 text-right font-mono tabular-nums font-bold text-slate-900">{formatPrice(cf.net_flow)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Gateway, COD & Bank Reconciliation */}
      {subTab === 'reconciliation' && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Payment Gateway Breakdown</h3>
              {(overview?.gateway_breakdown || []).map((g) => (
                <div key={g.provider} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{g.label} ({g.count})</span>
                  <span className="font-mono tabular-nums font-bold text-[#059669]">
                    Settled {formatPrice(g.settled_amount)}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Cash on Delivery (COD) Reconciliation</h3>
              <div className="flex justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <span>Total COD Orders</span>
                <strong className="font-mono">{formatPrice(overview?.cod_reconciliation?.total_cod_orders ?? 0)}</strong>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                <span>COD Collected &amp; Verified</span>
                <strong className="font-mono">{formatPrice(overview?.cod_reconciliation?.collected ?? 0)}</strong>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
                <span>COD Pending Rider Collection</span>
                <strong className="font-mono">{formatPrice(overview?.cod_reconciliation?.pending_collection ?? 0)}</strong>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddBankEntry} className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            <input type="text" required value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Bank Name" className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200" />
            <input type="text" required value={bankRef} onChange={(e) => setBankRef(e.target.value)} placeholder="Statement Ref #" className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200" />
            <input type="number" required min="1" value={bankAmt} onChange={(e) => setBankAmt(e.target.value)} placeholder="Amount (NPR)" className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200" />
            <select value={bankStatus} onChange={(e) => setBankStatus(e.target.value)} className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <option value="PENDING">Pending</option>
              <option value="MATCHED">Matched</option>
              <option value="DISCREPANCY">Discrepancy</option>
            </select>
            <button type="submit" disabled={savingBank} className="h-9 px-3 rounded-xl bg-[#059669] text-white font-bold cursor-pointer">
              {savingBank ? 'Saving...' : 'Log Bank Entry'}
            </button>
          </form>

          {bankEntries.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2">
              {bankEntries.map((b) => (
                <div key={b.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{b.bank_name} · {b.reference}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold">{formatPrice(b.amount)}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 border border-emerald-200 text-[#059669]">{b.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Expenses */}
      {subTab === 'expenses' && (
        <div className="space-y-4 text-xs">
          <form onSubmit={handleAddExpense} className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input type="text" required value={expTitle} onChange={(e) => setExpTitle(e.target.value)} placeholder="Expense Title" className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200" />
            <select value={expCat} onChange={(e) => setExpCat(e.target.value)} className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <option value="OPERATIONAL">Operational Expense</option>
              <option value="PURCHASE">Purchase Expense</option>
              <option value="MARKETING">Marketing Expense</option>
              <option value="RIDER_PAYOUT">Rider Payout</option>
              <option value="OTHER">Other Expense</option>
            </select>
            <input type="number" required min="1" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} placeholder="Amount (NPR)" className="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200" />
            <button type="submit" disabled={savingExp} className="h-9 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
              {savingExp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PlusCircle className="w-3.5 h-3.5" />}
              <span>Record Expense</span>
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2">
            {expenses.length === 0 ? (
              <p className="text-slate-500 text-center py-6">No operational or purchase expenses logged yet.</p>
            ) : (
              expenses.map((ex) => (
                <div key={ex.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900 block">{ex.title}</span>
                    <span className="text-slate-500">{ex.category} · {ex.incurred_on}</span>
                  </div>
                  <span className="font-mono font-bold text-rose-600">{formatPrice(ex.amount)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Financial Audit Logs */}
      {subTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900">Double-Entry Financial Audit Ledger</h3>
            <button
              type="button"
              onClick={() => adminService.downloadAdminAccountingExport('audit', 'csv').catch(() => {})}
              className="text-[#059669] font-bold hover:underline cursor-pointer"
            >
              Export Ledger CSV
            </button>
          </div>
          {(overview?.financial_audit_logs || []).length === 0 ? (
            <p className="text-slate-500 text-center py-6">No ledger audit entries recorded yet.</p>
          ) : (
            overview?.financial_audit_logs.map((l) => (
              <div key={l.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900">{l.entry_type}</span>
                  <span className="text-slate-500 ml-2">{l.description}</span>
                </div>
                <span className="font-mono font-bold text-slate-900">
                  {l.direction} · {formatPrice(l.amount)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
