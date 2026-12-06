import React, { useMemo, useState } from 'react';
import { Package, Search } from 'lucide-react';
import { AdminProductItem } from '../../types';

interface AdminProductsTabProps {
  products: AdminProductItem[];
  loading: boolean;
  formatPrice: (n: number) => string;
  onToggleActive: (id: number, currentlyActive: boolean) => void;
}

export default function AdminProductsTab({
  products,
  loading,
  formatPrice,
  onToggleActive,
}: AdminProductsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === 'active' && !p.isActive) return false;
      if (statusFilter === 'disabled' && p.isActive) return false;
      if (!q) return true;
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.vendorName || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, statusFilter]);

  return (
    <div className="space-y-4 font-sans antialiased">
      {/* Filter Toolbar */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product name, category, or store..."
              className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#4F46E5]/20 focus:border-[#4F46E5] transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'disabled')}
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 focus:border-[#4F46E5]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="disabled">Disabled Only</option>
          </select>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-600 tabular-nums shrink-0">
          {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Product Moderation Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Vendor</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center font-medium text-slate-500">
                  Loading products...
                </td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center font-medium text-slate-500">
                  No products found.
                </td>
              </tr>
            ) : (
              filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 bg-slate-100 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center shrink-0">
                          <Package className="w-4 h-4" />
                        </div>
                      )}
                      <div>
                        <span className="font-semibold text-slate-900 block">{p.name}</span>
                        {p.category && <span className="text-[11px] text-slate-500">{p.category}</span>}
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-100 text-[11px] font-semibold text-[#4F46E5]">
                      {p.vendorName}
                    </span>
                  </td>
                  <td className="p-3.5 font-semibold text-slate-900 tabular-nums">{formatPrice(p.price)}</td>
                  <td className="p-3.5 text-slate-600 tabular-nums">{p.stockCount}</td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                        p.isActive
                          ? 'bg-emerald-50 border-emerald-200 text-[#059669]'
                          : 'bg-rose-50 border-rose-200 text-rose-600'
                      }`}
                    >
                      {p.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleActive(p.id, Boolean(p.isActive))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        p.isActive
                          ? 'bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600'
                          : 'bg-[#059669] hover:bg-[#047857] text-white shadow-2xs'
                      }`}
                    >
                      {p.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
