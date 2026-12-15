import React, { useState, useEffect } from 'react';
import { X, Save, Loader2, Tag, Globe, Video } from 'lucide-react';
import { Category, Product } from '../../types';
import { sellerService } from '../../services/sellerService';

interface SellerProductEditModalProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (updated: Product) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function SellerProductEditModal({
  product,
  categories = [],
  onClose,
  onSaved,
  showToast,
}: SellerProductEditModalProps) {
  const [name, setName] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [extraCategorySlugs, setExtraCategorySlugs] = useState<string[]>([]);
  const [brand, setBrand] = useState('');
  const [sku, setSku] = useState('');
  const [origin, setOrigin] = useState('');
  const [unit, setUnit] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [statusVal, setStatusVal] = useState('SUBMITTED');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!product) return;
    setName(product.name || '');
    setCategorySlug(product.category?.slug || product.category_slug || '');
    setExtraCategorySlugs([]);
    setBrand(
      typeof product.brand === 'string'
        ? product.brand
        : product.brand?.name || ''
    );
    setSku(product.base_sku || '');
    setOrigin(product.origin || '');
    setUnit(product.unit || '');
    setOriginalPrice(String(product.original_price ?? ''));
    setDiscountedPrice(String(product.discounted_price ?? ''));
    setStock(String(product.stock ?? 0));
    setDescription(product.description || '');
    setVideoUrl(product.video_url || '');
    setMetaTitle(product.meta_title || '');
    setMetaDescription(product.meta_description || '');
    setStatusVal(product.status || 'SUBMITTED');
  }, [product]);

  if (!product) return null;

  const flatCategories: { id: string; slug: string; name: string }[] = [];
  for (const c of categories) {
    flatCategories.push({ id: c.id, slug: c.slug, name: c.name });
    if (Array.isArray(c.subcategories)) {
      for (const s of c.subcategories) {
        flatCategories.push({ id: s.id, slug: s.slug, name: `${c.name} › ${s.name}` });
      }
    }
  }

  const toggleExtraCategory = (slug: string) => {
    setExtraCategorySlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Product name is required', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        category_slug: categorySlug,
        category_slugs: extraCategorySlugs,
        brand: brand.trim(),
        base_sku: sku.trim(),
        origin: origin.trim(),
        unit: unit.trim(),
        original_price: Number(originalPrice) || Number(discountedPrice) || 0,
        discounted_price: Number(discountedPrice) || 0,
        stock: Math.max(0, parseInt(stock || '0', 10) || 0),
        description: description.trim(),
        video_url: videoUrl.trim(),
        meta_title: metaTitle.trim(),
        meta_description: metaDescription.trim(),
        status: statusVal,
      };
      const res = await sellerService.updateSellerProduct(product.id, payload);
      if (res?.success && res.product) {
        showToast('Product updated successfully', 'success');
        onSaved(res.product);
        onClose();
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl border border-slate-200 shadow-2xl overflow-hidden my-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Edit Product Details</h3>
            <p className="text-xs text-slate-500 truncate max-w-md">{product.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Product Name</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Primary Category</label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className={inputCls}
              >
                {flatCategories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Workflow Status</label>
              <select value={statusVal} onChange={(e) => setStatusVal(e.target.value)} className={inputCls}>
                <option value="DRAFT">Draft (Hidden)</option>
                <option value="SUBMITTED">Pending Admin Approval</option>
                {product.status === 'APPROVED' && <option value="APPROVED">Published (Live)</option>}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Brand</label>
              <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Himalayan Organic" className={inputCls} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">SKU / Product Code</label>
              <input type="text" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. SKU-1024" className={inputCls} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Origin</label>
              <input type="text" value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="e.g. Mustang, Nepal" className={inputCls} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Unit / Pack Size</label>
              <input type="text" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. 1 kg, 1 pc" className={inputCls} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Regular Price (NPR)</label>
              <input type="number" min="0" step="0.01" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} className={inputCls} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Selling Price (NPR)</label>
              <input type="number" min="0" step="0.01" value={discountedPrice} onChange={(e) => setDiscountedPrice(e.target.value)} className={inputCls} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Stock Quantity</label>
              <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} className={inputCls} />
            </div>

            <div>
              <label className="flex items-center gap-1 text-xs font-bold text-slate-700 mb-1">
                <Video className="w-3.5 h-3.5 text-emerald-600" />
                <span>Product Video URL</span>
              </label>
              <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            </div>
          </div>

          {flatCategories.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                <Tag className="w-3.5 h-3.5 text-emerald-600" />
                <span>Assign Additional Categories (Multi-Category)</span>
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {flatCategories
                  .filter((c) => c.slug !== categorySlug)
                  .map((c) => {
                    const checked = extraCategorySlugs.includes(c.slug);
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={() => toggleExtraCategory(c.slug)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {checked ? '✓ ' : '+ '}
                        {c.name}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              <span>SEO Metadata</span>
            </div>
            <input
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              placeholder="SEO Meta Title"
              className={inputCls}
            />
            <textarea
              rows={2}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              placeholder="SEO Meta Description"
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
