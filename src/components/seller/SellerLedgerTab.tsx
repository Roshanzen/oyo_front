import React from 'react';
import { ClipboardList, RefreshCw } from 'lucide-react';
import { InventoryMovementItem, Language } from '../../types';

interface SellerLedgerTabProps {
  movements: InventoryMovementItem[];
  language: Language;
  onRefresh: () => void;
}

export default function SellerLedgerTab({ movements = [], language, onRefresh }: SellerLedgerTabProps) {
  const safeMovements = Array.isArray(movements) ? movements : [];
  const restockCount = safeMovements.filter((m) => m.delta > 0).length;
  const deductionCount = safeMovements.filter((m) => m.delta < 0).length;

  return (
    <div className="space-y-5 font-sans antialiased">
      {/* Stock Movement Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Total Ledger Entries</span>
          <span className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">
            {safeMovements.length}
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Restocks &amp; Additions</span>
          <span className="text-2xl font-extrabold tracking-tight text-[#059669] tabular-nums">
            {restockCount}
          </span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 block mb-1">Order Deductions</span>
          <span className="text-2xl font-extrabold tracking-tight text-rose-600 tabular-nums">
            {deductionCount}
          </span>
        </div>
      </div>

      {/* Main Ledger Card */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
              <ClipboardList className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                {language === 'ne' ? 'स्टक भित्र/बाहिर खाता (Audit Ledger)' : 'Stock Movement Audit Ledger'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'ne'
                  ? 'अर्डर कट्टी र रिस्टकको वास्तविक PostgreSQL अभिलेख'
                  : 'Immutable PostgreSQL record of order deductions and restocks'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>{language === 'ne' ? 'रिफ्रेस' : 'Refresh'}</span>
          </button>
        </div>

        {safeMovements.length === 0 ? (
          <div className="py-12 text-center text-sm font-medium text-slate-500 border border-dashed border-slate-300 bg-[#F8FAFC] rounded-2xl">
            {language === 'ne' ? 'कुनै स्टक गतिविधि रेकर्ड छैन।' : 'No inventory movements recorded yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600 font-semibold">
                  <th className="py-3 px-3">Product</th>
                  <th className="py-3 px-3">Reason</th>
                  <th className="py-3 px-3">Delta</th>
                  <th className="py-3 px-3">Stock Change</th>
                  <th className="py-3 px-3">Note</th>
                  <th className="py-3 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {safeMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-900">{m.product_name}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700">
                        {m.reason}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[11px] font-bold tabular-nums ${
                          m.delta >= 0
                            ? 'bg-emerald-50 border-emerald-200 text-[#059669]'
                            : 'bg-rose-50 border-rose-200 text-rose-600'
                        }`}
                      >
                        {m.delta >= 0 ? `+${m.delta}` : m.delta}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700 tabular-nums">
                      {m.previous_stock} → {m.new_stock}
                    </td>
                    <td className="py-3 px-3 text-slate-500">{m.note || m.reference_id || '-'}</td>
                    <td className="py-3 px-3 text-slate-500 tabular-nums">
                      {new Date(m.created_at).toLocaleString()}
                    </td>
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
