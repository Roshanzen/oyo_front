import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Mail, Phone, RefreshCw, Search, Users } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { AdminCustomerCrmItem } from '../../types';
import AdminUserDetailModal from './AdminUserDetailModal';

interface AdminCustomersTabProps {
  formatPrice: (n: number) => string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function AdminCustomersTab({ formatPrice, showToast }: AdminCustomersTabProps) {
  const [customers, setCustomers] = useState<AdminCustomerCrmItem[]>([]);
  const [repeatCount, setRepeatCount] = useState(0);
  const [search, setSearch] = useState('');
  const [repeatOnly, setRepeatOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getAdminCustomers({
        search: search.trim() || undefined,
        repeat_only: repeatOnly,
      });
      setCustomers(res.customers || []);
      setRepeatCount(res.repeat_count ?? 0);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load customer directory', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, repeatOnly, showToast]);

  useEffect(() => {
    const t = setTimeout(loadCustomers, 200);
    return () => clearTimeout(t);
  }, [loadCustomers]);

  return (
    <div className="space-y-4 font-sans antialiased">
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center">
            <Users className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Customer CRM Directory</h2>
            <p className="text-xs text-slate-500">
              View customer profiles, repeat buyers ({repeatCount}), lifetime spend, order history &amp; complaints.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, or phone..."
              className="h-9 pl-9 pr-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#059669]"
            />
          </div>
          <button
            type="button"
            onClick={() => setRepeatOnly((v) => !v)}
            className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              repeatOnly
                ? 'bg-[#059669] text-white border-[#059669]'
                : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Repeat Customers Only
          </button>
          <button
            type="button"
            onClick={loadCustomers}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#059669]' : ''}`} />
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600 font-semibold">
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Contact Details</th>
              <th className="p-3.5 text-center">Orders</th>
              <th className="p-3.5 text-right">Lifetime Spend</th>
              <th className="p-3.5 text-center">Complaints</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  Loading customer CRM data...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  No customers found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="p-3.5">
                    <span className="font-bold text-slate-900 block">{c.full_name}</span>
                    {c.is_repeat_customer && (
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[10px] font-bold">
                        Repeat Buyer
                      </span>
                    )}
                  </td>
                  <td className="p-3.5 text-slate-600 space-y-0.5">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-400" /> {c.email}
                    </span>
                    {c.phone && (
                      <span className="flex items-center gap-1 tabular-nums">
                        <Phone className="w-3 h-3 text-[#059669]" /> {c.phone}
                      </span>
                    )}
                  </td>
                  <td className="p-3.5 text-center font-mono tabular-nums font-bold text-slate-900">
                    {c.order_count}
                  </td>
                  <td className="p-3.5 text-right font-mono tabular-nums font-bold text-[#059669]">
                    {formatPrice(c.total_spent)}
                  </td>
                  <td className="p-3.5 text-center">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        c.complaints_count > 0
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {c.complaints_count}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedUserId(c.id)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminUserDetailModal
        userId={selectedUserId}
        onClose={() => setSelectedUserId(null)}
        formatPrice={formatPrice}
        showToast={showToast}
      />
    </div>
  );
}
