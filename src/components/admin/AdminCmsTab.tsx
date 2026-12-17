import React, { useState } from 'react';
import { Check, Pencil, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { adminService, categoryService } from '../../services';
import { AdminCouponItem, Category, Promotion } from '../../types';
import { isEdibleCategoryDescriptor, matchesEdibleSlugOrName, resolveMediaUrl } from '../../utils';
import AdminHeroBannersTab from './AdminHeroBannersTab';

interface AdminCmsTabProps {
  categories: Category[];
  promotions: Promotion[];
  coupons: AdminCouponItem[];
  catName: string;
  catNameNe: string;
  catSlug: string;
  catDesc: string;
  catImageUrl: string;
  uploadingCatImg: boolean;
  editingCatId: string | number | null;
  editCatName: string;
  editCatImg: string;
  setCatName: (v: string) => void;
  setCatNameNe: (v: string) => void;
  setCatSlug: (v: string) => void;
  setCatDesc: (v: string) => void;
  setCatImageUrl: (v: string) => void;
  setUploadingCatImg: (b: boolean) => void;
  setEditingCatId: (id: string | number | null) => void;
  setEditCatName: (v: string) => void;
  setEditCatImg: (v: string) => void;
  promoTitle: string;
  promoSub: string;
  promoImageUrl: string;
  promoDestUrl: string;
  promoStartsAt: string;
  promoEndsAt: string;
  uploadingPromoImg: boolean;
  setPromoTitle: (v: string) => void;
  setPromoSub: (v: string) => void;
  setPromoImageUrl: (v: string) => void;
  setPromoDestUrl: (v: string) => void;
  setPromoStartsAt: (v: string) => void;
  setPromoEndsAt: (v: string) => void;
  setUploadingPromoImg: (b: boolean) => void;
  couponCode: string;
  couponDesc: string;
  couponVal: number;
  setCouponCode: (v: string) => void;
  setCouponDesc: (v: string) => void;
  setCouponVal: (v: number) => void;
  onUploadAsset: (
    file: File,
    entityType: string,
    setBusy: (b: boolean) => void,
    onDone: (url: string) => void
  ) => Promise<void>;
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const inputCls =
  'w-full h-10 px-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-colors';

export default function AdminCmsTab(props: AdminCmsTabProps) {
  const {
    categories,
    promotions,
    coupons,
    catName,
    catNameNe,
    catSlug,
    catDesc,
    catImageUrl,
    uploadingCatImg,
    editingCatId,
    editCatName,
    editCatImg,
    setCatName,
    setCatNameNe,
    setCatSlug,
    setCatDesc,
    setCatImageUrl,
    setUploadingCatImg,
    setEditingCatId,
    setEditCatName,
    setEditCatImg,
    promoTitle,
    promoSub,
    promoImageUrl,
    promoDestUrl,
    promoStartsAt,
    promoEndsAt,
    uploadingPromoImg,
    setPromoTitle,
    setPromoSub,
    setPromoImageUrl,
    setPromoDestUrl,
    setPromoStartsAt,
    setPromoEndsAt,
    setUploadingPromoImg,
    couponCode,
    couponDesc,
    couponVal,
    setCouponCode,
    setCouponDesc,
    setCouponVal,
    onUploadAsset,
    onRefresh,
    showToast,
  } = props;

  const [couponDiscountType, setCouponDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [couponMinOrder, setCouponMinOrder] = useState<string>('');
  const [couponUsageLimit, setCouponUsageLimit] = useState<string>('');
  const [couponStartsAt, setCouponStartsAt] = useState<string>('');
  const [couponExpiresAt, setCouponExpiresAt] = useState<string>('');
  const [catIsEdible, setCatIsEdible] = useState<boolean>(false);
  const [editCatIsEdible, setEditCatIsEdible] = useState<boolean>(false);

  return (
    <div className="space-y-8 font-sans antialiased">
      <AdminHeroBannersTab showToast={showToast} onBannersUpdated={onRefresh} />

      <div className="border-t border-slate-200/80 pt-6">
        <h3 className="text-base font-bold tracking-tight text-slate-900 mb-4">
          Categories, Legacy Promotions &amp; Coupons
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Categories Management */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const createPayload = {
                    name: catName.trim(),
                    name_ne: (catNameNe || catName).trim(),
                    slug: catSlug.trim(),
                    description: catDesc.trim(),
                    image_url: catImageUrl.trim() || undefined,
                    is_edible: catIsEdible,
                    category_group: catIsEdible ? 'fresh_food' : 'retail',
                  };
                  await categoryService.createCategory(createPayload);
                  setCatName('');
                  setCatNameNe('');
                  setCatSlug('');
                  setCatDesc('');
                  setCatImageUrl('');
                  setCatIsEdible(false);
                  showToast('Category created', 'success');
                  await onRefresh();
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Failed to create category', 'error');
                }
              }}
              className="space-y-2.5"
            >
              <h3 className="text-sm font-bold text-slate-900">Create Category</h3>
              <input
                required
                value={catName}
                onChange={(e) => {
                  const next = e.target.value;
                  setCatName(next);
                  if (matchesEdibleSlugOrName(catSlug, next)) {
                    setCatIsEdible(true);
                  }
                }}
                placeholder="Name (English)"
                className={inputCls}
              />
              <input
                value={catNameNe}
                onChange={(e) => setCatNameNe(e.target.value)}
                placeholder="Name (Nepali - Optional)"
                className={inputCls}
              />
              <input
                required
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                placeholder="slug-url"
                className={inputCls}
              />
              <input
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short description"
                className={inputCls}
              />
              <div className="flex gap-2 items-center">
                <label className="h-10 px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition-colors">
                  {uploadingCatImg ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#059669]" /> : <Upload className="w-3.5 h-3.5 text-slate-500" />}
                  <span>Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadAsset(f, 'category', setUploadingCatImg, setCatImageUrl);
                      e.target.value = '';
                    }}
                  />
                </label>
                <input
                  value={catImageUrl}
                  onChange={(e) => setCatImageUrl(e.target.value)}
                  placeholder="Category image URL"
                  className={inputCls}
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={catIsEdible}
                  onChange={(e) => setCatIsEdible(e.target.checked)}
                  className="w-4 h-4 accent-[#059669] rounded"
                />
                <span>Edible / Fresh Produce Category</span>
              </label>
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              >
                Add Category
              </button>
            </form>

            <div className="pt-3 border-t border-slate-100 space-y-2 max-h-80 overflow-y-auto">
              {categories.map((cat) => {
                const catKey = String(cat.id || cat.db_id || '');
                return (
                <div key={catKey || cat.slug} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs space-y-2">
                  {catKey && editingCatId === catKey ? (
                    <div className="space-y-2">
                      <input
                        value={editCatName}
                        onChange={(e) => setEditCatName(e.target.value)}
                        className="w-full h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                      />
                      <input
                        value={editCatImg}
                        onChange={(e) => setEditCatImg(e.target.value)}
                        placeholder="Image URL"
                        className="w-full h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                      />
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editCatIsEdible}
                          onChange={(e) => setEditCatIsEdible(e.target.checked)}
                          className="w-3.5 h-3.5 accent-[#059669] rounded"
                        />
                        <span>Edible / Fresh Produce Category</span>
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            if (!catKey) return;
                            try {
                              await categoryService.updateCategory(catKey, {
                                name: editCatName.trim(),
                                image_url: editCatImg.trim() || '',
                                is_edible: editCatIsEdible,
                                category_group: editCatIsEdible ? 'fresh_food' : 'retail',
                              });
                              setEditingCatId(null);
                              showToast('Category updated', 'success');
                              await onRefresh();
                            } catch (err) {
                              showToast(err instanceof Error ? err.message : 'Failed to update category', 'error');
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3 h-3" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCatId(null)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {cat.image_url && (
                          <img src={resolveMediaUrl(cat.image_url)} alt="" className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-900 flex items-center gap-1.5 truncate">
                            <span className="truncate">{cat.name}</span>
                            {isEdibleCategoryDescriptor(cat) && (
                              <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[10px] font-bold shrink-0">
                                Fresh
                              </span>
                            )}
                          </span>
                          <span className="text-slate-500 tabular-nums">
                            /{cat.slug} · {cat.item_count} items
                          </span>
                        </div>
                      </div>
                      {catKey && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCatId(catKey);
                              setEditCatName(cat.name);
                              setEditCatImg(cat.image_url || '');
                              setEditCatIsEdible(isEdibleCategoryDescriptor(cat));
                            }}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await categoryService.deleteCategory(catKey);
                                showToast(`Deactivated ${cat.name}`, 'info');
                                await onRefresh();
                              } catch (err) {
                                showToast(err instanceof Error ? err.message : 'Failed to remove category', 'error');
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                );
              })}
            </div>
          </div>

          {/* Promotions Management */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!promoImageUrl.trim()) {
                  showToast('Please upload or enter a promotion banner image URL', 'error');
                  return;
                }
                try {
                  await adminService.createAdminPromotion({
                    title: promoTitle,
                    subtitle: promoSub,
                    image_url: promoImageUrl.trim(),
                    destination_url: promoDestUrl.trim() || undefined,
                    starts_at: promoStartsAt || undefined,
                    ends_at: promoEndsAt || undefined,
                  });
                  setPromoTitle('');
                  setPromoSub('');
                  setPromoImageUrl('');
                  setPromoDestUrl('');
                  setPromoStartsAt('');
                  setPromoEndsAt('');
                  showToast('Promotion banner added', 'success');
                  onRefresh();
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Unable to create promotion', 'error');
                }
              }}
              className="space-y-2.5"
            >
              <h3 className="text-sm font-bold text-slate-900">Create Banner Promotion</h3>
              <input
                required
                value={promoTitle}
                onChange={(e) => setPromoTitle(e.target.value)}
                placeholder="Banner Title"
                className={inputCls}
              />
              <input
                required
                value={promoSub}
                onChange={(e) => setPromoSub(e.target.value)}
                placeholder="Subtitle"
                className={inputCls}
              />
              <div className="flex gap-2 items-center">
                <label className="h-10 px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition-colors">
                  {uploadingPromoImg ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#059669]" /> : <Upload className="w-3.5 h-3.5 text-slate-500" />}
                  <span>Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadAsset(f, 'promotion', setUploadingPromoImg, setPromoImageUrl);
                      e.target.value = '';
                    }}
                  />
                </label>
                <input
                  required
                  value={promoImageUrl}
                  onChange={(e) => setPromoImageUrl(e.target.value)}
                  placeholder="Banner image URL * (Recommended: 1920 × 600 px)"
                  className={inputCls}
                />
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Recommended size: <strong className="text-[#059669]">1920 × 600 px</strong> (21:7 / 16:5 widescreen ratio) for sharp edge-to-edge full width display without side gaps or distortion.
              </p>
              <input
                value={promoDestUrl}
                onChange={(e) => setPromoDestUrl(e.target.value)}
                placeholder="Destination URL (e.g. /category/top-deals)"
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-medium text-slate-500 block mb-1">Starts At</label>
                  <input
                    type="date"
                    value={promoStartsAt}
                    onChange={(e) => setPromoStartsAt(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-500 block mb-1">Ends At</label>
                  <input
                    type="date"
                    value={promoEndsAt}
                    onChange={(e) => setPromoEndsAt(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={catIsEdible}
                  onChange={(e) => setCatIsEdible(e.target.checked)}
                  className="w-4 h-4 accent-[#059669] rounded"
                />
                <span>Edible / Fresh Produce Category</span>
              </label>
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              >
                Publish Banner
              </button>
            </form>

            <div className="space-y-2 pt-3 border-t border-slate-100 max-h-80 overflow-y-auto">
              {promotions.map((pr) => (
                <div
                  key={pr.id}
                  className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs flex items-center justify-between gap-2 text-slate-600"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-900 block truncate">{pr.title}</span>
                    <span className="text-[#059669] font-medium">
                      {pr.badge} · {pr.is_active === false ? 'Inactive' : 'Active'}
                    </span>
                  </div>
                  {pr.db_id !== undefined && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await adminService.updateAdminPromotion(pr.db_id!, { is_active: pr.is_active === false });
                            onRefresh();
                          } catch (err) {
                            showToast(err instanceof Error ? err.message : 'Unable to update promotion', 'error');
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#059669] font-semibold hover:bg-emerald-50 cursor-pointer"
                      >
                        {pr.is_active === false ? 'Enable' : 'Disable'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await adminService.deleteAdminPromotion(pr.db_id!);
                            showToast('Banner deleted', 'info');
                            onRefresh();
                          } catch (err) {
                            showToast(err instanceof Error ? err.message : 'Unable to delete promotion', 'error');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Coupons Management */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await adminService.createAdminCoupon({
                  code: couponCode,
                  description: couponDesc,
                  discount_type: couponDiscountType,
                  discount_value: couponVal,
                  min_order_amount: couponMinOrder ? Number(couponMinOrder) : 0,
                  usage_limit: couponUsageLimit ? Number(couponUsageLimit) : null,
                  starts_at: couponStartsAt || undefined,
                  expires_at: couponExpiresAt || undefined,
                });
                setCouponCode('');
                setCouponDesc('');
                setCouponMinOrder('');
                setCouponUsageLimit('');
                setCouponStartsAt('');
                setCouponExpiresAt('');
                showToast('Coupon created', 'success');
                onRefresh();
              } catch (err) {
                showToast(err instanceof Error ? err.message : 'Unable to create coupon', 'error');
              }
            }}
            className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2.5"
          >
            <h3 className="text-sm font-bold text-slate-900">Create Coupon Code</h3>
            <input
              required
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="CODE (e.g. DASHAIN20)"
              className={inputCls}
            />
            <input
              required
              value={couponDesc}
              onChange={(e) => setCouponDesc(e.target.value)}
              placeholder="Description"
              className={inputCls}
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={couponDiscountType}
                onChange={(e) => setCouponDiscountType(e.target.value as 'PERCENTAGE' | 'FIXED')}
                className="h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (Rs)</option>
              </select>
              <input
                type="number"
                min="1"
                step="0.01"
                value={couponVal}
                onChange={(e) => setCouponVal(Number(e.target.value))}
                placeholder="Discount Value"
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                value={couponMinOrder}
                onChange={(e) => setCouponMinOrder(e.target.value)}
                placeholder="Min Order (Rs)"
                className={inputCls}
              />
              <input
                type="number"
                min="1"
                value={couponUsageLimit}
                onChange={(e) => setCouponUsageLimit(e.target.value)}
                placeholder="Usage Limit"
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-medium text-slate-500 block mb-1">Valid From</label>
                <input
                  type="date"
                  value={couponStartsAt}
                  onChange={(e) => setCouponStartsAt(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-500 block mb-1">Expires At</label>
                <input
                  type="date"
                  value={couponExpiresAt}
                  onChange={(e) => setCouponExpiresAt(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="h-9 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              Create Coupon
            </button>
            <div className="space-y-1.5 pt-2.5 border-t border-slate-100">
              {coupons.map((c) => (
                <div key={c.id} className="text-xs flex items-center justify-between text-slate-600 py-1 gap-2">
                  <span className="truncate tabular-nums">
                    <strong className="text-slate-900">{c.code}</strong> ({c.discountValue}
                    {c.discountType === 'percentage' ? '%' : ' Rs'})
                    {c.usageLimit ? ` · ${c.usedCount}/${c.usageLimit}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await adminService.toggleAdminCoupon(c.id, !c.isActive);
                        onRefresh();
                      } catch (err) {
                        showToast(err instanceof Error ? err.message : 'Unable to update coupon', 'error');
                      }
                    }}
                    className="font-semibold text-[#059669] hover:underline cursor-pointer shrink-0"
                  >
                    {c.isActive ? 'Disable' : 'Enable'}
                  </button>
                </div>
              ))}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
