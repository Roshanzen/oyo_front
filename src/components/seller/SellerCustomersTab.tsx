import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Mail,
  MessageSquareWarning,
  Phone,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import { sellerService } from '../../services/sellerService';
import { SellerCustomerItem } from '../../types';

interface SellerCustomersTabProps {
  formatPrice: (n: number) => string;
}

export default function SellerCustomersTab({ formatPrice }: SellerCustomersTabProps) {
  const [customers, setCustomers] = useState<SellerCustomerItem[]>([]);
  const [repeatCount, setRepeatCount] = useState(0);
  const [search, setSearch] = useState('');
  const [repeatOnly, setRepeatOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await sellerService.getSellerCustomers({
        search: search.trim() || undefined,
        repeat_only: repeatOnly,
      });
      setCustomers(Array.isArray(res.customers) ? res.customers : []);
      setRepeatCount(res.repeat_count ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load store customers.');
    } finally {
      setLoading(false);
    }
  }, [search, repeatOnly]);

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 200);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-5 font-sans antialiased">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Customer Relationship Management (CRM)</h2>
            <p className="text-xs text-slate-500">
              View store buyers, contact info, repeat shoppers ({repeatCount}), order history &amp; feedback.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, email..."
              className="h-9 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setRepeatOnly((v) => !v)}
            className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              repeatOnly
                ? 'bg-[#059669] text-white border-[#059669]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Repeat Customers Only
          </button>
          <button
            type="button"
            onClick={loadCustomers}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#059669]' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {loading && customers.length === 0 ? (
        <p className="text-xs text-slate-500 py-10 text-center">Loading customer insights...</p>
      ) : customers.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500 rounded-2xl bg-slate-50 border border-dashed border-slate-200">
          No customers match your current filter.
        </div>
      ) : (
        <div className="space-y-3">
          {customers.map((c) => {
            const expanded = expandedId === c.customer_id;
            return (
              <div
                key={c.customer_id}
                className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] overflow-hidden"
              >
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900">{c.full_name}</span>
                      {c.is_repeat_customer && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[10px] font-bold">
                          Repeat Buyer
                        </span>
                      )}
                      {c.complaints.length > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold">
                          <MessageSquareWarning className="w-3 h-3" />
                          <span>{c.complaints.length} Low-Rating Feedback</span>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {c.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3 h-3 text-[#059669]" /> {c.phone}
                        </span>
                      )}
                      {c.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-400" /> {c.email}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[11px] text-slate-500 block">
                        {c.order_count} Order{c.order_count === 1 ? '' : 's'}
                      </span>
                      <strong className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatPrice(c.total_spent)}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : c.customer_id)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>History</span>
                      {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-200/70 bg-white space-y-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-700 mb-1.5">Recent Orders</p>
                      <div className="flex flex-wrap gap-2">
                        {c.orders.map((o) => (
                          <span
                            key={o.sub_order_number}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 tabular-nums"
                          >
                            <strong>{o.order_number}</strong> · {o.status} · {formatPrice(o.total)}
                          </span>
                        ))}
                      </div>
                    </div>
                    {c.complaints.length > 0 && (
                      <div>
                        <p className="font-bold text-rose-700 mb-1">Customer Feedback / Complaints</p>
                        {c.complaints.map((cp) => (
                          <div key={cp.id} className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900">
                            <strong>{cp.product_name}</strong> ({cp.rating}★): {cp.comment}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
