import React, { useCallback, useEffect, useState } from 'react';
import { Flame, Loader2, Megaphone, PlusCircle, RefreshCw, Sparkles, Tag } from 'lucide-react';
import { sellerService } from '../../services/sellerService';
import { Product, SellerMarketingResponse } from '../../types';

interface SellerMarketingTabProps {
  sellerProducts: Product[];
  formatPrice: (n: number) => string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function SellerMarketingTab({
  sellerProducts = [],
  formatPrice,
  showToast,
}: SellerMarketingTabProps) {
  const [data, setData] = useState<SellerMarketingResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('10');
  const [minOrderAmount, setMinOrderAmount] = useState('0');
  const [usageLimit, setUsageLimit] = useState('100');
  const [savingCoupon, setSavingCoupon] = useState(false);

  // Campaign request state
  const [reqType, setReqType] = useState<'DISCOUNT_OFFER' | 'FESTIVAL_OFFER' | 'FEATURED_PRODUCT' | 'PROMO_BANNER'>('FESTIVAL_OFFER');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [productId, setProductId] = useState('');
  const [discountPct, setDiscountPct] = useState('15');
  const [submittingCampaign, setSubmittingCampaign] = useState(false);

  const loadMarketing = useCallback(async () => {
    setLoading(true);
    try {
      const res = await sellerService.getSellerMarketing();
      setData(res);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load marketing tools', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMarketing();
  }, [loadMarketing]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      showToast('Enter a coupon code', 'error');
      return;
    }
    setSavingCoupon(true);
    try {
      await sellerService.createSellerCoupon({
        code: couponCode.trim().toUpperCase(),
        discount_type: discountType,
        discount_value: Number(discountValue) || 10,
        min_order_amount: Number(minOrderAmount) || 0,
        usage_limit: Number(usageLimit) || 100,
      });
      showToast('Store coupon created!', 'success');
      setCouponCode('');
      await loadMarketing();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create coupon', 'error');
    } finally {
      setSavingCoupon(false);
    }
  };

  const handleSubmitCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Campaign title is required', 'error');
      return;
    }
    setSubmittingCampaign(true);
    try {
      await sellerService.createSellerCampaignRequest({
        request_type: reqType,
        title: title.trim(),
        description: desc.trim(),
        product_id: productId || undefined,
        discount_percentage: Number(discountPct) || undefined,
      });
      showToast('Campaign request submitted to OyoPasal Admin!', 'success');
      setTitle('');
      setDesc('');
      await loadMarketing();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to submit campaign request', 'error');
    } finally {
      setSubmittingCampaign(false);
    }
  };

  return (
    <div className="space-y-6 font-sans antialiased">
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Discounts, Coupons &amp; Marketing Campaigns</h2>
            <p className="text-xs text-slate-500">
              Launch store coupons, festival offers, featured product requests &amp; promotional banners.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadMarketing}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#059669]' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Coupon */}
        <form onSubmit={handleCreateCoupon} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
            <Tag className="w-4 h-4 text-[#059669]" />
            <span>Create Store Discount Coupon</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Coupon Code</label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. DASHAIN15"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono uppercase focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Discount Type</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value === 'FIXED' ? 'FIXED' : 'PERCENTAGE')}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (NPR)</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Discount Value</label>
              <input
                type="number"
                min="1"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Min Order (NPR)</label>
              <input
                type="number"
                min="0"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Usage Limit</label>
              <input
                type="number"
                min="1"
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingCoupon}
            className="w-full py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {savingCoupon ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PlusCircle className="w-3.5 h-3.5" />}
            <span>Publish Coupon</span>
          </button>

          {(data?.coupons?.length ?? 0) > 0 && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-[11px] font-bold text-slate-500 uppercase">Active Store Coupons</p>
              <div className="flex flex-wrap gap-2">
                {data?.coupons.map((c) => (
                  <span
                    key={c.id}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold"
                  >
                    <strong className="font-mono">{c.code}</strong> ({c.discount_value}
                    {c.discount_type === 'PERCENTAGE' ? '%' : ' NPR'} off · {c.used_count}/{c.usage_limit})
                  </span>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* Submit Festival / Featured / Banner Request */}
        <form onSubmit={handleSubmitCampaign} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Festival Offer, Featured Product &amp; Banner Request</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Campaign Type</label>
              <select
                value={reqType}
                onChange={(e) => setReqType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              >
                <option value="FESTIVAL_OFFER">Festival Offer</option>
                <option value="DISCOUNT_OFFER">Flash Discount Offer</option>
                <option value="FEATURED_PRODUCT">Featured Product Request</option>
                <option value="PROMO_BANNER">Promotional Banner Request</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Discount % (Optional)</label>
              <input
                type="number"
                min="0"
                max="90"
                value={discountPct}
                onChange={(e) => setDiscountPct(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Campaign Headline</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Tihar Organic Gift Box Offer"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Target Product (Optional)</label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              >
                <option value="">All Store Products / Storewide Banner</option>
                {sellerProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatPrice(p.discounted_price)})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Details / Banner Copy</label>
              <textarea
                rows={2}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Promo dates, headline message, or product highlight notes..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submittingCampaign}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {submittingCampaign && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Submit Request to Admin</span>
          </button>

          {(data?.campaigns?.length ?? 0) > 0 && (
            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <p className="text-[11px] font-bold text-slate-500 uppercase">Recent Campaign Requests</p>
              {data?.campaigns.slice(0, 4).map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-slate-800 truncate">{c.title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Best Selling Report */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-500" />
          <span>Best Selling Product Report</span>
        </h3>
        {(data?.best_selling?.length ?? 0) === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            Best selling product metrics appear as customer orders are delivered.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <th className="py-2.5 px-3">Product</th>
                  <th className="py-2.5 px-3 text-center">Units Sold</th>
                  <th className="py-2.5 px-3 text-right">Total Sales Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.best_selling.map((item) => (
                  <tr key={item.product_id || item.name}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{item.name}</td>
                    <td className="py-2.5 px-3 text-center tabular-nums font-semibold">{item.units_sold}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-extrabold text-[#059669]">
                      {formatPrice(item.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
