import React, { useState, useEffect, useRef } from 'react';
import { X, Save, Loader2, Tag, Globe, Video } from 'lucide-react';
import { Category, Product } from '../../types';
import { sellerService } from '../../services/sellerService';
import { isEdibleCategorySlugInTree } from '../../utils';
import StorefrontPlacementCard, { StorefrontPlacementFlags } from './StorefrontPlacementCard';
import FreshFoodDetailsCard from './FreshFoodDetailsCard';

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
  const [unitLabel, setUnitLabel] = useState('');
  const [isOrganic, setIsOrganic] = useState(false);
  const [isVeg, setIsVeg] = useState<boolean | null>(null);
  const [prepOrHarvestNote, setPrepOrHarvestNote] = useState('');
  const [placementFlags, setPlacementFlags] = useState<StorefrontPlacementFlags>({
    showInNearby: true,
    isTrending: false,
    isNewArrival: true,
    isHotDeal: false,
  });
  const sellingPriceRef = useRef<HTMLInputElement | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!product) return;
    setName(product.name || '');
    setCategorySlug(product.category?.slug || product.category_slug || '');
    const hydratedSlugs = Array.isArray(product.category_slugs)
      ? product.category_slugs.filter((s) => Boolean(s) && s !== (product.category?.slug || product.category_slug))
      : Array.isArray(product.categories)
      ? product.categories
          .map((c) => c?.slug)
          .filter((s): s is string => Boolean(s) && s !== (product.category?.slug || product.category_slug))
      : [];
    setExtraCategorySlugs(Array.from(new Set(hydratedSlugs)));
    setBrand(
      typeof product.brand === 'string'
        ? product.brand
        : product.brand?.name || ''
    );
    setSku(product.base_sku || '');
    setOrigin(product.origin || '');
    setUnit(product.unit || '');
    setUnitLabel(product.unit_label || product.unit || '');
    setIsOrganic(Boolean(product.is_organic));
    setIsVeg(product.is_veg ?? null);
    setPrepOrHarvestNote(product.prep_or_harvest_note || '');
    setOriginalPrice(String(product.original_price ?? ''));
    setDiscountedPrice(String(product.discounted_price ?? ''));
    setStock(String(product.stock ?? 0));
    setDescription(product.description || '');
    setVideoUrl(product.video_url || '');
    setMetaTitle(product.meta_title || '');
    setMetaDescription(product.meta_description || '');
    setStatusVal(product.status || 'SUBMITTED');
    const secSet = new Set(Array.isArray(product.sections) ? product.sections : []);
    setPlacementFlags({
      showInNearby: product.show_in_nearby ?? true,
      isTrending: product.is_trending ?? secSet.has('trending'),
      isNewArrival: product.is_new_arrival ?? true,
      isHotDeal: product.is_hot_deal ?? secSet.has('hot_deals'),
    });
  }, [product]);

  if (!product) return null;

  const isEdibleCat = isEdibleCategorySlugInTree(categorySlug, categories);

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

  const [productType, setProductType] = useState<'SIMPLE' | 'VARIABLE'>('SIMPLE');
  const [editVariants, setEditVariants] = useState<
    Array<{
      id?: string;
      sku: string;
      color?: string;
      size?: string;
      weight?: string;
      regular_price: string;
      price: string;
      stock: string;
      image_url: string;
      is_active: boolean;
    }>
  >([]);

  useEffect(() => {
    if (!product) return;
    const rawVars = Array.isArray(product.variants) ? product.variants : [];
    const hasVar = product.product_type === 'VARIABLE' || rawVars.length > 1 || Boolean(product.has_variants);
    setProductType(hasVar ? 'VARIABLE' : 'SIMPLE');
    setEditVariants(
      rawVars.map((v, idx) => ({
        id: v.id,
        sku: v.sku || `${product.base_sku || 'SKU'}-V${idx + 1}`,
        color: v.color || v.color_name || v.attributes?.color || '',
        size: v.size || v.attributes?.size || '',
        weight: v.weight || v.attributes?.weight || '',
        regular_price: String(v.original_price ?? v.regular_price ?? v.price ?? ''),
        price: String(v.price ?? v.selling_price ?? ''),
        stock: String(v.stock ?? v.stock_quantity ?? 0),
        image_url: String(v.image_url || v.attributes?.image_url || ''),
        is_active: v.is_active !== false,
      }))
    );
  }, [product]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Product name is required', 'error');
      return;
    }
    const regNum = Number(originalPrice) || Number(discountedPrice) || 0;
    const sellNum = Number(discountedPrice) || 0;
    if (placementFlags.isHotDeal && !(regNum > sellNum && sellNum > 0)) {
      showToast('Hot Deals items require a Selling Price lower than Regular Price.', 'error');
      sellingPriceRef.current?.focus();
      return;
    }
    setSaving(true);
    try {
      const storefrontSections: string[] = [];
      if (placementFlags.showInNearby) storefrontSections.push('nearby');
      if (placementFlags.isTrending) storefrontSections.push('trending');
      if (placementFlags.isNewArrival) storefrontSections.push('new_arrivals');
      if (placementFlags.isHotDeal) storefrontSections.push('hot_deals');

      const normalizedVariants =
        productType === 'VARIABLE' && editVariants.length > 0
          ? editVariants.map((v, idx) => ({
              ...(v.id ? { id: v.id } : {}),
              sku: v.sku.trim() || `${sku.trim() || product.base_sku || 'SKU'}-V${idx + 1}`,
              color: v.color?.trim() || undefined,
              size: v.size?.trim() || undefined,
              weight: v.weight?.trim() || undefined,
              original_price: Number(v.regular_price) || Number(v.price) || regNum,
              price: Number(v.price) || sellNum,
              stock: Math.max(0, parseInt(v.stock || '0', 10) || 0),
              image_url: v.image_url.trim() || undefined,
              is_active: v.is_active,
            }))
          : undefined;

      const uniqueExtraSlugs = Array.from(
        new Set(extraCategorySlugs.filter((s) => Boolean(s) && s !== categorySlug))
      );

      const payload: Record<string, unknown> = {
        name: name.trim(),
        category_slug: categorySlug,
        categories: uniqueExtraSlugs,
        category_slugs: uniqueExtraSlugs,
        product_type: productType,
        ...(normalizedVariants ? { variants: normalizedVariants } : {}),
        brand: brand.trim(),
        base_sku: sku.trim(),
        origin: origin.trim(),
        unit: unit.trim() || unitLabel.trim(),
        unit_label: isEdibleCat ? (unitLabel.trim() || unit.trim()) : '',
        is_organic: isEdibleCat ? isOrganic : false,
        is_veg: isEdibleCat ? isVeg : null,
        prep_or_harvest_note: isEdibleCat ? prepOrHarvestNote.trim() : '',
        show_in_nearby: placementFlags.showInNearby,
        is_trending: placementFlags.isTrending,
        is_new_arrival: placementFlags.isNewArrival,
        is_hot_deal: placementFlags.isHotDeal,
        storefront_sections: storefrontSections,
        original_price: regNum,
        discounted_price: sellNum,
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
                onChange={(e) => {
                  const nextSlug = e.target.value;
                  setCategorySlug(nextSlug);
                  setExtraCategorySlugs((prev) => prev.filter((s) => s !== nextSlug));
                  if (!isEdibleCategorySlugInTree(nextSlug, categories)) {
                    setUnitLabel('');
                    setIsOrganic(false);
                    setIsVeg(null);
                    setPrepOrHarvestNote('');
                  }
                }}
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
              <input ref={sellingPriceRef} type="number" min="0" step="0.01" value={discountedPrice} onChange={(e) => setDiscountedPrice(e.target.value)} className={inputCls} />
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

            <div className="sm:col-span-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Product Type &amp; Variations</span>
                  <span className="text-[11px] text-slate-500">Switch between single Simple Product and Multi-Variation product</span>
                </div>
                <div className="inline-flex rounded-xl bg-slate-200/70 p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setProductType('SIMPLE')}
                    className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                      productType === 'SIMPLE' ? 'bg-white text-[#059669] shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Simple
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductType('VARIABLE')}
                    className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                      productType === 'VARIABLE' ? 'bg-white text-[#059669] shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Variable ({editVariants.length})
                  </button>
                </div>
              </div>

              {productType === 'VARIABLE' && (
                <div className="space-y-2">
                  <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                    <table className="w-full text-[11px] text-left">
                      <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="p-2">SKU</th>
                          <th className="p-2">Color</th>
                          <th className="p-2">Size</th>
                          <th className="p-2">Weight / Cap.</th>
                          <th className="p-2">Reg. Price</th>
                          <th className="p-2">Sell Price</th>
                          <th className="p-2">Stock</th>
                          <th className="p-2 text-center">Active</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {editVariants.map((ev, eIdx) => (
                          <tr key={ev.id || eIdx}>
                            <td className="p-1.5">
                              <input
                                type="text"
                                value={ev.sku}
                                onChange={(e) =>
                                  setEditVariants((prev) =>
                                    prev.map((row, idx) => (idx === eIdx ? { ...row, sku: e.target.value } : row))
                                  )
                                }
                                className="w-24 px-1.5 py-1 rounded border border-slate-200 text-slate-900 font-mono"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                value={ev.color || ''}
                                placeholder="e.g. Red"
                                onChange={(e) =>
                                  setEditVariants((prev) =>
                                    prev.map((row, idx) => (idx === eIdx ? { ...row, color: e.target.value } : row))
                                  )
                                }
                                className="w-20 px-1.5 py-1 rounded border border-slate-200 text-slate-900"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                value={ev.size || ''}
                                placeholder="e.g. M"
                                onChange={(e) =>
                                  setEditVariants((prev) =>
                                    prev.map((row, idx) => (idx === eIdx ? { ...row, size: e.target.value } : row))
                                  )
                                }
                                className="w-16 px-1.5 py-1 rounded border border-slate-200 text-slate-900"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="text"
                                value={ev.weight || ''}
                                placeholder="e.g. 500 g"
                                onChange={(e) =>
                                  setEditVariants((prev) =>
                                    prev.map((row, idx) => (idx === eIdx ? { ...row, weight: e.target.value } : row))
                                  )
                                }
                                className="w-20 px-1.5 py-1 rounded border border-slate-200 text-slate-900"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="number"
                                min="0"
                                value={ev.regular_price}
                                onChange={(e) =>
                                  setEditVariants((prev) =>
                                    prev.map((row, idx) => (idx === eIdx ? { ...row, regular_price: e.target.value } : row))
                                  )
                                }
                                className="w-20 px-1.5 py-1 rounded border border-slate-200 text-slate-900 tabular-nums"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="number"
                                min="0"
                                value={ev.price}
                                onChange={(e) =>
                                  setEditVariants((prev) =>
                                    prev.map((row, idx) => (idx === eIdx ? { ...row, price: e.target.value } : row))
                                  )
                                }
                                className="w-20 px-1.5 py-1 rounded border border-slate-200 text-slate-900 tabular-nums"
                              />
                            </td>
                            <td className="p-1.5">
                              <input
                                type="number"
                                min="0"
                                value={ev.stock}
                                onChange={(e) =>
                                  setEditVariants((prev) =>
                                    prev.map((row, idx) => (idx === eIdx ? { ...row, stock: e.target.value } : row))
                                  )
                                }
                                className="w-16 px-1.5 py-1 rounded border border-slate-200 text-slate-900 tabular-nums"
                              />
                            </td>
                            <td className="p-1.5 text-center">
                              <input
                                type="checkbox"
                                checked={ev.is_active}
                                onChange={(e) =>
                                  setEditVariants((prev) =>
                                    prev.map((row, idx) => (idx === eIdx ? { ...row, is_active: e.target.checked } : row))
                                  )
                                }
                                className="accent-[#059669] cursor-pointer"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditVariants((prev) => [
                        ...prev,
                        {
                          sku: `${sku || product.base_sku || 'SKU'}-V${prev.length + 1}`,
                          color: '',
                          size: '',
                          weight: '',
                          regular_price: originalPrice || discountedPrice || '100',
                          price: discountedPrice || '100',
                          stock: stock || '20',
                          image_url: '',
                          is_active: true,
                        },
                      ])
                    }
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[#059669] text-xs font-bold cursor-pointer hover:bg-emerald-100"
                  >
                    + Add Variation Row
                  </button>
                </div>
              )}
            </div>
          </div>

          <StorefrontPlacementCard
            value={placementFlags}
            onChange={setPlacementFlags}
            regularPrice={originalPrice}
            sellingPrice={discountedPrice}
            onFocusDiscountPrice={() => sellingPriceRef.current?.focus()}
          />

          {isEdibleCat && (
            <FreshFoodDetailsCard
              unitLabel={unitLabel}
              setUnitLabel={setUnitLabel}
              isOrganic={isOrganic}
              setIsOrganic={setIsOrganic}
              isVeg={isVeg}
              setIsVeg={setIsVeg}
              prepOrHarvestNote={prepOrHarvestNote}
              setPrepOrHarvestNote={setPrepOrHarvestNote}
              onSyncLegacyUnit={(v) => {
                if (!unit.trim()) setUnit(v);
              }}
            />
          )}

          {flatCategories.length > 0 && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                <Tag className="w-3.5 h-3.5 text-emerald-600" />
                <span>Assign Additional Categories (Multi-Category)</span>
              </label>
              <div className="flex flex-wrap gap-2">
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
