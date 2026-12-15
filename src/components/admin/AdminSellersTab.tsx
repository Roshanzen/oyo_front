import React, { useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { AdminSellerItem } from '../../types';
import AdminVendorDetailModal from './AdminVendorDetailModal';

interface AdminSellersTabProps {
  sellers: AdminSellerItem[];
  loading: boolean;
  search?: string;
  statusFilter?: string;
  activeFilter?: string;
  page?: number;
  totalPages?: number;
  totalCount?: number;
  onChangeSearch?: (v: string) => void;
  onChangeStatusFilter?: (v: string) => void;
  onChangeActiveFilter?: (v: string) => void;
  onPageChange?: (p: number) => void;
  onApprove: (vendorDbId: number | string, vendorName: string, status: 'approved' | 'suspended') => void;
  onToggleCommission: (vendorDbId: number | string, currentRate: number) => void;
  formatPrice?: (n: number) => string;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function AdminSellersTab({
  sellers,
  loading,
  search = '',
  statusFilter = 'ALL',
  activeFilter = 'ALL',
  page = 1,
  totalPages = 1,
  totalCount,
  onChangeSearch,
  onChangeStatusFilter,
  onChangeActiveFilter,
  onPageChange,
  onApprove,
  onToggleCommission,
  formatPrice = (n) => `Rs. ${n}`,
  showToast = () => {},
}: AdminSellersTabProps) {
  const [inspectVendorId, setInspectVendorId] = useState<string | null>(null);
  return (
    <div className="space-y-4 font-sans antialiased">
      {/* Search, Status & Active Filters */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => onChangeSearch?.(e.target.value)}
              placeholder="Search store name, owner, or email..."
              aria-label="Search sellers"
              className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => onChangeStatusFilter?.(e.target.value)}
            aria-label="Filter by approval status"
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          >
            <option value="ALL">All Approval Statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <select
            value={activeFilter}
            onChange={(e) => onChangeActiveFilter?.(e.target.value)}
            aria-label="Filter by active state"
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          >
            <option value="ALL">Active &amp; Inactive</option>
            <option value="true">Active Only</option>
            <option value="false">Inactive Only</option>
          </select>
        </div>
        {typeof totalCount === 'number' && (
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-600 tabular-nums shrink-0">
            {totalCount} seller{totalCount === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm font-medium text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          Loading sellers...
        </div>
      ) : sellers.length === 0 ? (
        <div className="p-10 text-center text-sm font-medium text-slate-500 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          No sellers match the selected filters.
        </div>
      ) : (
        <div className="space-y-3">
          {sellers.map((v) => {
            const initial = (v.name || 'S').trim().charAt(0).toUpperCase();
            const isApproved = v.approval_status === 'approved';
            const isPending = v.approval_status === 'pending';

            return (
              <div
                key={v.db_id || v.id}
                className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-300/80 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] font-bold text-sm flex items-center justify-center shrink-0">
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900">{v.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${
                          isApproved
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : isPending
                            ? 'bg-amber-50 border-amber-200 text-amber-700'
                            : 'bg-rose-50 border-rose-200 text-rose-600'
                        }`}
                      >
                        {v.approval_status}
                      </span>
                      {typeof v.is_active === 'boolean' && (
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                            v.is_active
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-slate-100 border-slate-200 text-slate-600'
                          }`}
                        >
                          {v.is_active ? 'Active' : 'Inactive'}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[10px] font-semibold text-[#059669] tabular-nums">
                        Commission: {v.commission_rate ?? 10}%
                      </span>
                    </div>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      {v.owner_name ? <span>Owner: {v.owner_name} ·</span> : null}
                      <span>{v.area}</span>
                      <span>·</span>
                      <span>{v.email}</span>
                      <span>·</span>
                      <span className="tabular-nums">{v.phone}</span>
                    </p>
                    {v.application_number && (
                      <p className="text-[11px] font-medium text-slate-500 mt-1">
                        App #{v.application_number} ({v.application_status || v.approval_status})
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  {!isApproved && (
                    <button
                      type="button"
                      onClick={() => onApprove(v.db_id || v.id, v.name, 'approved')}
                      className="px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                    >
                      Approve Store
                    </button>
                  )}
                  {v.approval_status !== 'suspended' && (
                    <button
                      type="button"
                      onClick={() => onApprove(v.db_id || v.id, v.name, 'suspended')}
                      className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Suspend
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setInspectVendorId(String(v.db_id || v.id))}
                    className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Profile &amp; Plans</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCommission(v.db_id || v.id, v.commission_rate ?? 10)}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Toggle Rate (10%/12%)
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && onPageChange && (
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs text-xs font-medium text-slate-600">
          <span className="tabular-nums">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold disabled:opacity-40 transition-colors cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold disabled:opacity-40 transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
      <AdminVendorDetailModal
        vendorId={inspectVendorId}
        onClose={() => setInspectVendorId(null)}
        formatPrice={formatPrice}
        showToast={showToast}
      />
    </div>
  );
}
