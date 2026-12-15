import React, { useEffect, useState } from 'react';
import { Loader2, Save, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { AdminProductItem, AdminSellerItem, Category } from '../../types';

interface AdminProductFormModalProps {
  isOpen: boolean;
  editingProduct: AdminProductItem | null;
  categories: Category[];
  sellers: AdminSellerItem[];
  onClose: () => void;
  onSaved: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const STANDARD_UNITS = ['Kg', 'Gram', 'Piece', 'Dozen', 'Litre', 'Packet'];

export default function AdminProductFormModal({
  isOpen,
  editingProduct,
  categories = [],
  sellers = [],
  onClose,
  onSaved,
  showToast,
}: AdminProductFormModalProps) {
  const [name, setName] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [brand, setBrand] = useState('');
  const [sku, setSku] = useState('');
  const [unit, setUnit] = useState('Piece');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [costPrice, setCostPrice] = useState('0');
  const [stock, setStock] = useState('25');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [statusVal, setStatusVal] = useState('APPROVED');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestSelling, setIsBestSelling] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingProduct) {
      setName(editingProduct.name || '');
      setCategorySlug(editingProduct.category_slug || categories[0]?.slug || '');
      setVendorId(editingProduct.vendorId || '');
      setBrand(editingProduct.brand || '');
      setSku(editingProduct.base_sku || '');
      setUnit(editingProduct.unit || 'Piece');
      setPrice(String(editingProduct.price ?? ''));
      setOriginalPrice(String(editingProduct.originalPrice ?? ''));
      setCostPrice(String(editingProduct.costPrice ?? '0'));
      setStock(String(editingProduct.stockCount ?? 0));
      setImageUrl(editingProduct.image || '');
      setDescription(editingProduct.description || '');
      setStatusVal(editingProduct.status || (editingProduct.isActive ? 'APPROVED' : 'SUBMITTED'));
      setIsFeatured(Boolean(editingProduct.isFeatured));
      setIsBestSelling(Boolean(editingProduct.isBestSelling));
      setIsNewArrival(Boolean(editingProduct.isNewArrival));
    } else {
      setName('');
      setCategorySlug(categories[0]?.slug || '');
      setVendorId(sellers[0]?.db_id ? String(sellers[0].db_id) : '');
      setBrand('');
      setSku('');
      setUnit('Piece');
      setPrice('');
      setOriginalPrice('');
      setCostPrice('0');
      setStock('25');
      setImageUrl('');
      setDescription('');
      setStatusVal('APPROVED');
      setIsFeatured(false);
      setIsBestSelling(false);
      setIsNewArrival(true);
    }
  }, [isOpen, editingProduct, categories, sellers]);

  if (!isOpen) return null;

  const flatCategories: Array<{ slug: string; name: string }> = [];
  for (const c of categories) {
    flatCategories.push({ slug: c.slug, name: c.name });
    if (Array.isArray(c.subcategories)) {
      for (const s of c.subcategories) {
        flatCategories.push({ slug: s.slug, name: `${c.name} > ${s.name}` });
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || Number(price) <= 0) {
      showToast('Enter product name and valid selling price', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        category_slug: categorySlug,
        vendor_id: vendorId || undefined,
        brand: brand.trim(),
        base_sku: sku.trim(),
        unit: unit.trim() || 'Piece',
        price: Number(price),
        original_price: Number(originalPrice) || Number(price),
        cost_price: Number(costPrice) || 0,
        stock: Math.max(0, parseInt(stock || '0', 10) || 0),
        image_url: imageUrl.trim(),
        description: description.trim(),
        status: statusVal,
        is_featured: isFeatured,
        is_best_selling: isBestSelling,
        is_new_arrival: isNewArrival,
      };
      if (editingProduct) {
        await adminService.updateAdminProduct(editingProduct.id, payload);
        showToast('Product updated cleanly', 'success');
      } else {
        await adminService.createAdminProduct(payload);
        showToast('Product created successfully', 'success');
      }
      onSaved();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#059669]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto font-sans antialiased">
      <div className="bg-white rounded-2xl w-full max-w-2xl border border-slate-200 shadow-2xl overflow-hidden my-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-[#F8FAFC]">
          <h3 className="text-sm font-extrabold text-slate-900">
            {editingProduct ? `Edit Product · ${editingProduct.name}` : 'Create Marketplace Product'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 max-h-[78vh] overflow-y-auto text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Product Name</label>
              <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>

            {!editingProduct && sellers.length > 0 && (
              <div>
                <label className="block font-bold text-slate-700 mb-1">Assign Store / Vendor</label>
                <select value={vendorId} onChange={(e) => setVendorId(e.target.value)} className={inputCls}>
                  {sellers.map((s) => (
                    <option key={s.id} value={String(s.db_id || s.id)}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">Category</label>
              <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className={inputCls}>
                {flatCategories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Unit (Kg, Gram, Piece, Dozen, Litre, Packet)</label>
              <select
                value={STANDARD_UNITS.includes(unit) ? unit : 'custom'}
                onChange={(e) => setUnit(e.target.value === 'custom' ? unit : e.target.value)}
                className={inputCls}
              >
                {STANDARD_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
                {!STANDARD_UNITS.includes(unit) && <option value="custom">{unit}</option>}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Brand</label>
              <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Optional brand" className={inputCls} />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">SKU</label>
              <input type="text" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="Auto if empty" className={inputCls} />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Selling Price (NPR)</label>
              <input required type="number" min="1" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Original Price (NPR)</label>
              <input type="number" min="0" step="0.01" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} className={inputCls} />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Cost Price / COGS (NPR)</label>
              <input type="number" min="0" step="0.01" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className={inputCls} />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Stock Count</label>
              <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} className={inputCls} />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Moderation Status</label>
              <select value={statusVal} onChange={(e) => setStatusVal(e.target.value)} className={inputCls}>
                <option value="APPROVED">Approved (Published)</option>
                <option value="SUBMITTED">Pending Review</option>
                <option value="REJECTED">Rejected</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Primary Image URL</label>
              <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://... or /media/..." className={inputCls} />
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-4 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="w-4 h-4 rounded text-[#059669]" />
                <span>Featured Product</span>
              </label>
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={isBestSelling} onChange={(e) => setIsBestSelling(e.target.checked)} className="w-4 h-4 rounded text-[#059669]" />
                <span>Best Selling</span>
              </label>
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} className="w-4 h-4 rounded text-[#059669]" />
                <span>New Arrival</span>
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#059669]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{editingProduct ? 'Save Product' : 'Create Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
