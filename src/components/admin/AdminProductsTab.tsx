import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Package,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { AdminProductItem, AdminSellerItem, Category } from '../../types';
import AdminProductFormModal from './AdminProductFormModal';

interface AdminProductsTabProps {
  products: AdminProductItem[];
  categories?: Category[];
  sellers?: AdminSellerItem[];
  loading: boolean;
  formatPrice: (n: number) => string;
  onToggleActive: (id: string | number, currentlyActive: boolean) => void;
  onModerateStatus?: (id: string | number, approvalStatus: 'approved' | 'rejected') => void;
  onDeleteProduct?: (id: string | number, name: string) => void;
  onRefresh?: () => void;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function AdminProductsTab({
  products,
  categories = [],
  sellers = [],
  loading,
  formatPrice,
  onToggleActive,
  onModerateStatus,
  onDeleteProduct,
  onRefresh = () => {},
  showToast = () => {},
}: AdminProductsTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'active' | 'disabled'>('all');
  const [storeFilter, setStoreFilter] = useState('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProductItem | null>(null);
  const [importingBulk, setImportingBulk] = useState(false);
  const bulkInputRef = useRef<HTMLInputElement>(null);

  const storeNames = useMemo(() => {
    const names = Array.from(new Set(products.map((p) => p.vendorName).filter(Boolean)));
    return names.sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === 'pending' && p.approvalStatus !== 'pending') return false;
      if (statusFilter === 'active' && !p.isActive) return false;
      if (statusFilter === 'disabled' && p.isActive) return false;
      if (storeFilter !== 'ALL' && p.vendorName !== storeFilter) return false;
      if (!q) return true;
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.vendorName || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, statusFilter, storeFilter]);

  const handleBulkImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportingBulk(true);
    try {
      const res = await adminService.importAdminProducts(file);
      showToast(`Imported ${res.created} products (${res.skipped} skipped)`, res.created > 0 ? 'success' : 'info');
      onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Bulk import failed', 'error');
    } finally {
      setImportingBulk(false);
      e.target.value = '';
    }
  };

  const handleQuickFlag = async (p: AdminProductItem, field: 'is_featured' | 'is_best_selling' | 'is_new_arrival', nextVal: boolean) => {
    try {
      await adminService.updateAdminProduct(p.id, { [field]: nextVal });
      showToast('Product merchandising flag updated', 'success');
      onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update product flag', 'error');
    }
  };

  return (
    <div className="space-y-4 font-sans antialiased">
      {/* Filter & Bulk Toolbar */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product name, category, or store..."
              className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'active' | 'disabled')}
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Approval</option>
            <option value="active">Active / Approved</option>
            <option value="disabled">Disabled / Rejected</option>
          </select>
          <select
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
            className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
          >
            <option value="ALL">All Stores</option>
            {storeNames.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input ref={bulkInputRef} type="file" accept=".csv,.xlsx" onChange={handleBulkImport} className="hidden" />
          <button
            type="button"
            onClick={() => adminService.downloadAdminProductTemplate('csv').catch((e) => showToast(e?.message || 'Failed', 'error'))}
            className="h-10 px-3 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669]" />
            <span>Template</span>
          </button>
          <button
            type="button"
            disabled={importingBulk}
            onClick={() => bulkInputRef.current?.click()}
            className="h-10 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-[#059669] inline-flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{importingBulk ? 'Importing...' : 'Bulk Import'}</span>
          </button>
          <button
            type="button"
            onClick={() => adminService.exportAdminProducts('csv').catch((e) => showToast(e?.message || 'Failed', 'error'))}
            className="h-10 px-3 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="h-10 px-3.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Product Moderation & Merchandising Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Vendor</th>
              <th className="p-3.5">Price &amp; Flags</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5">Approval</th>
              <th className="p-3.5 text-right">Actions</th>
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
                        {p.category && (
                          <span className="text-[11px] text-slate-500">
                            {p.category} · {p.unit}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[11px] font-semibold text-[#059669]">
                      {p.vendorName}
                    </span>
                  </td>
                  <td className="p-3.5 space-y-1">
                    <span className="font-semibold text-slate-900 tabular-nums block">{formatPrice(p.price)}</span>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => handleQuickFlag(p, 'is_featured', !p.isFeatured)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                          p.isFeatured ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-slate-50 border-slate-200 text-slate-400'
                        }`}
                      >
                        Featured
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickFlag(p, 'is_best_selling', !p.isBestSelling)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                          p.isBestSelling ? 'bg-emerald-50 border-emerald-200 text-[#059669]' : 'bg-slate-50 border-slate-200 text-slate-400'
                        }`}
                      >
                        Best Seller
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickFlag(p, 'is_new_arrival', !p.isNewArrival)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                          p.isNewArrival ? 'bg-sky-50 border-sky-200 text-sky-700' : 'bg-slate-50 border-slate-200 text-slate-400'
                        }`}
                      >
                        New
                      </button>
                    </div>
                  </td>
                  <td className="p-3.5 text-slate-600 tabular-nums">{p.stockCount}</td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                        p.isActive
                          ? 'bg-emerald-50 border-emerald-200 text-[#059669]'
                          : p.approvalStatus === 'pending'
                            ? 'bg-amber-50 border-amber-200 text-amber-700'
                            : 'bg-rose-50 border-rose-200 text-rose-600'
                      }`}
                    >
                      {p.isActive ? 'Approved' : p.approvalStatus === 'pending' ? 'Pending Review' : 'Rejected/Off'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {p.approvalStatus === 'pending' && onModerateStatus && (
                        <>
                          <button
                            type="button"
                            onClick={() => onModerateStatus(p.id, 'approved')}
                            className="px-2.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                            title="Approve Vendor Submission"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onModerateStatus(p.id, 'rejected')}
                            className="px-2 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 font-semibold inline-flex items-center gap-1 cursor-pointer"
                            title="Reject Submission"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setFormOpen(true);
                        }}
                        className="p-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 cursor-pointer"
                        title="Edit Product"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleActive(p.id, Boolean(p.isActive))}
                        className={`px-2.5 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${
                          p.isActive
                            ? 'bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600'
                            : 'bg-[#059669] hover:bg-[#047857] text-white shadow-2xs'
                        }`}
                      >
                        {p.isActive ? 'Disable' : 'Enable'}
                      </button>
                      {onDeleteProduct && (
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(p.id, p.name)}
                          className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminProductFormModal
        isOpen={formOpen}
        editingProduct={editingProduct}
        categories={categories}
        sellers={sellers}
        onClose={() => setFormOpen(false)}
        onSaved={onRefresh}
        showToast={showToast}
      />
    </div>
  );
}
