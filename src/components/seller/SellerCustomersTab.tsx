import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  FileSpreadsheet,
  Mail,
  MapPin,
  MessageSquareWarning,
  Phone,
  RefreshCw,
  Search,
  Upload,
  Users,
} from 'lucide-react';
import { sellerService } from '../../services/sellerService';
import { SellerCustomerItem } from '../../types';
import { normalizeSellerCustomersResponse } from '../../utils/sellerCustomerNormalizer';

interface SellerCustomersTabProps {
  formatPrice: (n: number) => string;
}

export default function SellerCustomersTab({ formatPrice }: SellerCustomersTabProps) {
  const [customers, setCustomers] = useState<SellerCustomerItem[]>([]);
  const [repeatCount, setRepeatCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [repeatOnly, setRepeatOnly] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await sellerService.getSellerCustomers({
        search: search.trim() || undefined,
        repeat_only: repeatOnly,
        page,
        page_size: PAGE_SIZE,
      });
      const normalized = normalizeSellerCustomersResponse(res);
      setCustomers(normalized.customers);
      setRepeatCount(normalized.repeatCount);
      setTotalCount(normalized.totalCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load store customers.');
    } finally {
      setLoading(false);
    }
  }, [search, repeatOnly, page]);

  const handleExport = async (format: 'xlsx' | 'csv') => {
    setExporting(true);
    setError(null);
    try {
      await sellerService.exportSellerCustomers({
        search: search.trim() || undefined,
        repeat_only: repeatOnly,
        format,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export customers file.');
    } finally {
      setExporting(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImporting(true);
    setError(null);
    setImportFeedback(null);
    try {
      const res = await sellerService.importSellerCustomers(file);
      setImportFeedback(
        res?.message ||
          `Imported ${res?.imported_count ?? 0} contact(s), updated ${res?.updated_count ?? 0}.`
      );
      setPage(1);
      await loadCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import Excel/CSV customer data.');
    } finally {
      setImporting(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 200);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  const totalPages = Math.max(1, Math.ceil((totalCount || customers.length) / PAGE_SIZE));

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
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, phone, email, address..."
              className="h-9 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setRepeatOnly((v) => !v);
              setPage(1);
            }}
            className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              repeatOnly
                ? 'bg-[#059669] text-white border-[#059669]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Repeat Customers Only
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleImportFile}
            data-testid="seller-customers-import-input"
            className="hidden"
          />
          <button
            type="button"
            disabled={importing}
            onClick={() => importInputRef.current?.click()}
            data-testid="seller-customers-import-btn"
            className="h-9 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{importing ? 'Importing...' : 'Import Excel (.xlsx)'}</span>
          </button>
          <button
            type="button"
            onClick={() => sellerService.downloadSellerCustomersTemplate().catch((err) => setError(err instanceof Error ? err.message : 'Template download failed'))}
            className="h-9 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            title="Download sample Excel customer import template"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669]" />
            <span>Template</span>
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={() => handleExport('xlsx')}
            className="h-9 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{exporting ? 'Exporting...' : 'Export Excel (.xlsx)'}</span>
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={() => handleExport('csv')}
            className="h-9 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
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

      {importFeedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
          <span>{importFeedback}</span>
        </div>
      )}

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
          {customers.filter(Boolean).map((c, idx) => {
            const customerId = c?.customer_id || `customer-${idx}`;
            const expanded = expandedId === customerId;
            const customerOrders = Array.isArray(c?.orders) ? c.orders : [];
            const customerComplaints = Array.isArray(c?.complaints) ? c.complaints : [];
            const orderCount = Number(c?.order_count ?? customerOrders.length) || 0;
            const totalSpent = Number(c?.total_spent ?? 0) || 0;
            return (
              <div
                key={customerId}
                className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] overflow-hidden"
              >
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900">{c?.full_name || 'Customer'}</span>
                      {Boolean(c?.is_repeat_customer) && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[10px] font-bold">
                          Repeat Buyer
                        </span>
                      )}
                      {customerComplaints.length > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold">
                          <MessageSquareWarning className="w-3 h-3" />
                          <span>{customerComplaints.length} Low-Rating Feedback</span>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3 text-[#059669]" /> {c?.phone || 'Not provided'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" /> {c?.email || 'Not provided'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" /> {c?.delivery_address || 'Not provided'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" /> Registered:{' '}
                        {c?.registration_date ? new Date(c.registration_date).toLocaleDateString() : 'Not provided'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[11px] text-slate-500 block">
                        {orderCount} Order{orderCount === 1 ? '' : 's'}
                      </span>
                      <strong className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatPrice(totalSpent)}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : customerId)}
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
                      {customerOrders.length === 0 ? (
                        <p className="text-slate-400">No recent orders recorded.</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {customerOrders.map((o, oIdx) => (
                            <span
                              key={o?.sub_order_number || `${customerId}-ord-${oIdx}`}
                              className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 tabular-nums"
                            >
                              <strong>{o?.order_number || o?.sub_order_number || 'Order'}</strong> · {o?.status || 'PENDING'} · {formatPrice(Number(o?.total ?? 0) || 0)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {customerComplaints.length > 0 && (
                      <div>
                        <p className="font-bold text-rose-700 mb-1">Customer Feedback / Complaints</p>
                        {customerComplaints.map((cp, cIdx) => (
                          <div key={cp?.id || `${customerId}-cp-${cIdx}`} className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900">
                            <strong>{cp?.product_name || 'Product'}</strong> ({cp?.rating ?? 0}★): {cp?.comment || ''}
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

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-600">
          <span className="tabular-nums">
            Page {page} of {totalPages} ({totalCount} customers)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1 font-semibold"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1 font-semibold"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
