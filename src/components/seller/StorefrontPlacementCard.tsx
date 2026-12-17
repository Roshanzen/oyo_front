import React from 'react';
import {
  AlertCircle,
  Check,
  Flame,
  Layers,
  MapPin,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

export interface StorefrontPlacementFlags {
  showInNearby: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isHotDeal: boolean;
}

interface StorefrontPlacementCardProps {
  value: StorefrontPlacementFlags;
  onChange: (next: StorefrontPlacementFlags) => void;
  regularPrice?: number | string | '';
  sellingPrice?: number | string | '';
  onFocusDiscountPrice?: () => void;
}

const TARGET_OPTIONS: Array<{
  key: keyof StorefrontPlacementFlags;
  title: string;
  description: string;
  badge: string;
  badgeCls: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: 'showInNearby',
    title: 'Nearby Products',
    description: "Show to shoppers within your store's local delivery radius",
    badge: 'Location-Based',
    badgeCls: 'bg-emerald-50 border-emerald-200 text-[#059669]',
    Icon: MapPin,
  },
  {
    key: 'isTrending',
    title: 'Trending Products',
    description: 'Highlight as a popular, high-demand item in your category',
    badge: 'Featured Feed',
    badgeCls: 'bg-indigo-50 border-indigo-200 text-[#4F46E5]',
    Icon: TrendingUp,
  },
  {
    key: 'isNewArrival',
    title: 'New Arrivals',
    description: 'Promote in the freshly added catalog section for new stock',
    badge: 'Fresh Stock',
    badgeCls: 'bg-sky-50 border-sky-200 text-sky-700',
    Icon: Sparkles,
  },
  {
    key: 'isHotDeal',
    title: 'Hot Deals',
    description: 'Feature in promotional deals (requires a sale/discounted price)',
    badge: 'Promo & Discount',
    badgeCls: 'bg-amber-50 border-amber-200 text-amber-700',
    Icon: Flame,
  },
];

export default function StorefrontPlacementCard({
  value,
  onChange,
  regularPrice,
  sellingPrice,
  onFocusDiscountPrice,
}: StorefrontPlacementCardProps) {
  const regNum = Number(regularPrice || 0);
  const sellNum = Number(sellingPrice || 0);
  const hasValidDiscount = sellNum > 0 && regNum > sellNum;
  const showHotDealsHelper = value.isHotDeal && !hasValidDiscount;

  const allSelected =
    value.showInNearby && value.isTrending && value.isNewArrival && value.isHotDeal;

  const handleToggle = (key: keyof StorefrontPlacementFlags) => {
    const nextVal = !value[key];
    onChange({ ...value, [key]: nextVal });
    if (key === 'isHotDeal' && nextVal && !hasValidDiscount) {
      onFocusDiscountPrice?.();
    }
  };

  const handleSelectAll = () => {
    onChange({
      showInNearby: true,
      isTrending: true,
      isNewArrival: true,
      isHotDeal: true,
    });
    if (!hasValidDiscount) {
      onFocusDiscountPrice?.();
    }
  };

  const handleReset = () => {
    onChange({
      showInNearby: true,
      isTrending: false,
      isNewArrival: true,
      isHotDeal: false,
    });
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-2xs p-4">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold tracking-tight text-slate-900">
              Storefront Target Sections
            </h3>
            <p className="text-[11px] text-slate-500 truncate">
              Choose which Customer Storefront sections this product appears in
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!allSelected && (
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-xs font-semibold text-[#059669] hover:underline cursor-pointer"
            >
              Select All
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Compact Choosable Section Buttons */}
      <div className="flex flex-wrap gap-2 mt-3">
        {TARGET_OPTIONS.map(({ key, title, description, Icon }) => {
          const active = Boolean(value[key]);
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleToggle(key)}
              aria-pressed={active}
              title={description}
              data-testid={`target-section-${key}`}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-50 border-[#059669] text-[#047857] shadow-2xs'
                  : 'bg-[#F8FAFC] border-slate-200/90 text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#059669]' : 'text-slate-400'}`} />
              <span className="whitespace-nowrap">{title}</span>
              {active ? (
                <span className="w-4 h-4 rounded-full bg-[#059669] text-white inline-flex items-center justify-center shrink-0 ml-0.5">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              ) : (
                <span className="w-3.5 h-3.5 rounded-full border border-slate-300 bg-white shrink-0 ml-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Smart "Hot Deals" Discount Helper */}
      {showHotDealsHelper && (
        <div
          data-testid="hot-deals-discount-helper"
          className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 mt-3 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Hot Deals requires an offer discount</p>
              <p className="mt-0.5 text-amber-700">
                Enter a <strong>Sale / Offer Price</strong> strictly lower than your Regular / MRP Price so customers see an accurate % OFF badge in Hot Deals.
              </p>
            </div>
          </div>
          {onFocusDiscountPrice && (
            <button
              type="button"
              onClick={onFocusDiscountPrice}
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] shrink-0 cursor-pointer"
            >
              Set Sale Price
            </button>
          )}
        </div>
      )}
    </div>
  );
}
