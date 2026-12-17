import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Image as ImageIcon,
  Layers,
  Package,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Sparkles,
  ToggleRight,
  Trash2,
  Upload,
} from 'lucide-react';
import { sellerService } from '../../services/sellerService';
import { translateCategoryName, TranslatorFn } from '../../i18n';
import { Language, Product } from '../../types';
import { resolveMediaUrl } from '../../utils';

interface SellerCatalogTabProps {
  sellerProducts: Product[];
  lowStockItems: Product[];
  healthyItems: Product[];
  searchCatalogQuery: string;
  setSearchCatalogQuery: (q: string) => void;
  inventoryFilter: 'all' | 'low' | 'healthy';
  setInventoryFilter: (f: 'all' | 'low' | 'healthy') => void;
  loadingProducts: boolean;
  restockingId: string | null;
  restockingAll: boolean;
  language: Language;
  formatPrice: (n: number) => string;
  t: TranslatorFn;
  onRefresh: () => void;
  onRestock: (productId: string, addQty: number) => void;
  onRestockAllLow: () => void;
  onToggleStock: (productId: string) => void;
  onRequestDelete: (product: Product) => void;
  onOpenGallery: (product: Product) => void;
  onManageVariants?: (product: Product) => void;
  onEditProduct?: (product: Product) => void;
  onUpdateProduct?: (product: Product) => void;
  showToast?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function SellerCatalogTab({
  sellerProducts = [],
  lowStockItems = [],
  healthyItems = [],
  searchCatalogQuery,
  setSearchCatalogQuery,
  inventoryFilter,
  setInventoryFilter,
  loadingProducts,
  restockingId,
  restockingAll,
  language,
  formatPrice,
  t,
  onRefresh,
  onRestock,
  onRestockAllLow,
  onToggleStock,
  onRequestDelete,
  onOpenGallery,
  onManageVariants,
  onEditProduct,
  onUpdateProduct,
  showToast,
}: SellerCatalogTabProps) {
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});
  const [togglingPlacementKey, setTogglingPlacementKey] = useState<string | null>(null);
  const [importingBulk, setImportingBulk] = useState(false);
  const bulkInputRef = useRef<HTMLInputElement>(null);

  const handleTogglePlacementFlag = async (
    prod: Product,
    field: 'show_in_nearby' | 'is_trending' | 'is_new_arrival' | 'is_hot_deal'
  ) => {
    const curVal =
      field === 'show_in_nearby'
        ? prod.show_in_nearby ?? true
        : field === 'is_trending'
        ? Boolean(prod.is_trending)
        : field === 'is_new_arrival'
        ? prod.is_new_arrival ?? true
        : Boolean(prod.is_hot_deal);
    const nextVal = !curVal;

    if (field === 'is_hot_deal' && nextVal) {
      const reg = Number(prod.original_price || 0);
      const sell = Number(prod.discounted_price || 0);
      if (!(reg > sell && sell > 0)) {
        showToast?.('Set a discounted Selling Price lower than Regular Price before enabling Hot Deal.', 'error');
        return;
      }
    }

    const opKey = `${prod.id}-${field}`;
    setTogglingPlacementKey(opKey);
    try {
      const res = await sellerService.updateSellerProduct(prod.id, { [field]: nextVal });
      if (res?.success && res.product) {
        onUpdateProduct?.(res.product);
        showToast?.('Storefront placement updated', 'success');
      }
    } catch (err) {
      showToast?.(err instanceof Error ? err.message : 'Could not update placement', 'error');
    } finally {
      setTogglingPlacementKey(null);
    }
  };

  const handleBulkImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportingBulk(true);
    try {
      const res = await sellerService.importBulkProducts(file);
      showToast?.(
        `Bulk import finished: ${res.created} created (Pending Admin Approval), ${res.skipped} skipped.`,
        res.created > 0 ? 'success' : 'info'
      );
      onRefresh();
    } catch (err) {
      showToast?.(err instanceof Error ? err.message : 'Bulk import failed', 'error');
    } finally {
      setImportingBulk(false);
      e.target.value = '';
    }
  };

  const safeProducts = Array.isArray(sellerProducts) ? sellerProducts : [];
  const safeLowStock = Array.isArray(lowStockItems) ? lowStockItems : [];
  const safeHealthy = Array.isArray(healthyItems) ? healthyItems : [];

  let filtered = safeProducts.filter(
    (p) =>
      p &&
      ((p.name || '').toLowerCase().includes((searchCatalogQuery || '').toLowerCase()) ||
        (p.category?.name || '').toLowerCase().includes((searchCatalogQuery || '').toLowerCase()))
  );
  if (inventoryFilter === 'low') {
    filtered = filtered.filter((p) => p && (p.stock <= (p.low_stock_threshold ?? 5) || !p.in_stock));
  } else if (inventoryFilter === 'healthy') {
    filtered = filtered.filter((p) => p && p.stock > (p.low_stock_threshold ?? 5) && p.in_stock);
  }

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-5 font-sans antialiased">
      {safeLowStock.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">{t('seller.lowAlertTitle')}</h3>
              <p className="text-xs font-medium text-rose-700 mt-0.5 tabular-nums">
                {safeLowStock.length}{' '}
                {language === 'ne'
                  ? 'सामान कम स्टक वा स्टक सकिएको अवस्थामा छ।'
                  : 'products are at critical stock or out of stock.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              onClick={onRestockAllLow}
              disabled={restockingAll}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
            >
              {restockingAll ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <PlusCircle className="w-3.5 h-3.5" />
              )}
              <span>{t('seller.restockAllLow')}</span>
            </button>
            <button
              onClick={() => setInventoryFilter(inventoryFilter === 'low' ? 'all' : 'low')}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-rose-100 text-rose-700 font-semibold text-xs border border-rose-200 cursor-pointer transition-colors"
            >
              {inventoryFilter === 'low' ? t('seller.showAllProducts') : t('seller.filterLowOnly')}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-[#059669] flex items-center justify-center shrink-0">
            <Package className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
              {t('seller.inventoryTitle')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t('seller.inventorySub')}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={bulkInputRef}
            type="file"
            accept=".csv,.xlsx"
            onChange={handleBulkImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => sellerService.downloadBulkTemplate('csv').catch((e) => showToast?.(e?.message || 'Template download failed', 'error'))}
            title="Download CSV/Excel Import Template"
            className="h-10 px-3 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669]" />
            <span className="hidden xl:inline">Template</span>
          </button>
          <button
            type="button"
            disabled={importingBulk}
            onClick={() => bulkInputRef.current?.click()}
            title="Bulk Upload Products via CSV or Excel (.xlsx)"
            className="h-10 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#059669] border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{importingBulk ? 'Uploading...' : 'Bulk Import'}</span>
          </button>
          <button
            type="button"
            onClick={() => sellerService.exportBulkProducts('csv').catch((e) => showToast?.(e?.message || 'Export failed', 'error'))}
            title="Export Store Catalog to CSV"
            className="h-10 px-3 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden xl:inline">Export</span>
          </button>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchCatalogQuery}
              onChange={(e) => setSearchCatalogQuery(e.target.value)}
              placeholder={t('seller.searchCatalogPlaceholder')}
              className="h-10 pl-9 pr-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] w-52 sm:w-64 transition-colors"
            />
          </div>
          <button
            onClick={onRefresh}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-slate-600 border border-slate-200 cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loadingProducts ? 'animate-spin text-[#059669]' : ''}`} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setInventoryFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors tabular-nums ${
            inventoryFilter === 'all'
              ? 'bg-[#059669] text-white shadow-2xs'
              : 'text-slate-600 bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200'
          }`}
        >
          {t('seller.filterAll', { count: safeProducts.length })}
        </button>
        <button
          onClick={() => setInventoryFilter('low')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors tabular-nums ${
            inventoryFilter === 'low'
              ? 'bg-rose-600 text-white shadow-2xs'
              : 'text-slate-600 bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200'
          }`}
        >
          {t('seller.filterLow', { count: safeLowStock.length })}
        </button>
        <button
          onClick={() => setInventoryFilter('healthy')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors tabular-nums ${
            inventoryFilter === 'healthy'
              ? 'bg-[#059669] text-white shadow-2xs'
              : 'text-slate-600 bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200'
          }`}
        >
          {t('seller.filterHealthy', { count: safeHealthy.length })}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center text-sm font-medium text-slate-500 rounded-2xl bg-[#F8FAFC] border border-dashed border-slate-300">
          {language === 'ne' ? 'कुनै सामान भेटिएन' : 'No matching catalog products found.'}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600 font-semibold">
                <th className="py-3 px-3">{t('seller.colProduct')}</th>
                <th className="py-3 px-3">{t('seller.colCategory')}</th>
                <th className="py-3 px-3">{t('seller.colPrice')}</th>
                <th className="py-3 px-3">{t('seller.colLevel')}</th>
                <th className="py-3 px-3">{t('seller.colRestock')}</th>
                <th className="py-3 px-3 text-right">{t('seller.colActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((prod) => {
                const isLowStock = prod.stock <= (prod.low_stock_threshold ?? 5) || !prod.in_stock;
                const isOut = prod.stock === 0 || !prod.in_stock;
                const resolvedThumb = resolveMediaUrl(prod.image_url);
                const thumbBroken = brokenThumbs[prod.id] || !prod.image_url || !resolvedThumb;
                return (
                  <tr
                    key={prod.id}
                    className={
                      isLowStock
                        ? 'bg-rose-50/70 hover:bg-rose-50 transition-colors'
                        : 'hover:bg-slate-50/80 transition-colors'
                    }
                  >
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        {thumbBroken ? (
                          <div className="w-11 h-11 rounded-xl bg-slate-100 shrink-0 flex items-center justify-center text-slate-400 border border-slate-200">
                            <Sparkles className="w-5 h-5" />
                          </div>
                        ) : (
                          <img
                            src={resolvedThumb}
                            alt={prod.name}
                            onError={() => setBrokenThumbs((prev) => ({ ...prev, [prod.id]: true }))}
                            className="w-11 h-11 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                          />
                        )}
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`font-bold text-sm ${isLowStock ? 'text-rose-900' : 'text-slate-900'}`}>
                              {prod.name}
                            </span>
                            {prod.status && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  prod.status === 'APPROVED'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : prod.status === 'SUBMITTED'
                                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                                      : prod.status === 'REJECTED'
                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {prod.status === 'SUBMITTED'
                                  ? 'Pending Approval'
                                  : prod.status === 'APPROVED'
                                    ? 'Published'
                                    : prod.status}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="text-xs text-slate-500 tabular-nums">
                              {prod.unit} · {prod.gallery?.length || 1} photo{(prod.gallery?.length || 1) > 1 ? 's' : ''}
                            </span>
                            {prod.has_variants && (
                              <button
                                type="button"
                                onClick={() => onManageVariants?.(prod)}
                                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[11px] font-semibold cursor-pointer hover:bg-emerald-100 transition-colors"
                              >
                                {prod.available_colors && prod.available_colors.length > 0 && (
                                  <span className="flex items-center -space-x-1">
                                    {prod.available_colors.slice(0, 4).map((c, i) => (
                                      <span
                                        key={i}
                                        className="w-2.5 h-2.5 rounded-full border border-slate-300"
                                        style={{ backgroundColor: typeof c === 'string' ? '#000000' : c.color_code || '#000000' }}
                                        title={typeof c === 'string' ? c : c.name}
                                      />
                                    ))}
                                  </span>
                                )}
                                <span className="tabular-nums">
                                  {prod.variants?.length || 0} variants
                                  {prod.available_sizes && prod.available_sizes.length > 0 && ` (${prod.available_sizes.join(', ')})`}
                                </span>
                              </button>
                            )}
                          </div>
                          {/* Quick Storefront Target Placement Pills */}
                          <div className="flex flex-wrap items-center gap-1 mt-1.5">
                            {(
                              [
                                {
                                  key: 'show_in_nearby' as const,
                                  label: 'Nearby',
                                  active: prod.show_in_nearby ?? true,
                                  activeCls: 'bg-emerald-50 border-emerald-200 text-[#059669]',
                                },
                                {
                                  key: 'is_trending' as const,
                                  label: 'Trending',
                                  active: Boolean(prod.is_trending),
                                  activeCls: 'bg-indigo-50 border-indigo-200 text-[#4F46E5]',
                                },
                                {
                                  key: 'is_new_arrival' as const,
                                  label: 'New Arrival',
                                  active: prod.is_new_arrival ?? true,
                                  activeCls: 'bg-sky-50 border-sky-200 text-sky-700',
                                },
                                {
                                  key: 'is_hot_deal' as const,
                                  label: 'Hot Deal',
                                  active: Boolean(prod.is_hot_deal),
                                  activeCls: 'bg-amber-50 border-amber-200 text-amber-700',
                                },
                              ]
                            ).map((badge) => {
                              const busy = togglingPlacementKey === `${prod.id}-${badge.key}`;
                              return (
                                <button
                                  key={badge.key}
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleTogglePlacementFlag(prod, badge.key)}
                                  title={`Toggle ${badge.label} section placement`}
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                                    badge.active
                                      ? badge.activeCls
                                      : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
                                  }`}
                                >
                                  {badge.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 font-medium">
                      {translateCategoryName(prod.category.slug || prod.category.name, prod.category.name, language)}
                    </td>
                    <td className="py-3.5 px-3 tabular-nums font-bold text-slate-900">
                      {formatPrice(prod.discounted_price)}
                    </td>
                    <td className="py-3.5 px-3">
                      {isOut ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-600 border border-rose-200 tabular-nums">
                          <AlertCircle className="w-3 h-3" /> {t('common.outOfStock')} (0)
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 tabular-nums">
                          <AlertTriangle className="w-3 h-3" /> {t('seller.lowStockOnlyLeft', { count: prod.stock })}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#059669] border border-emerald-200 tabular-nums">
                          <CheckCircle2 className="w-3 h-3" /> {t('common.inStock')} ({prod.stock})
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onRestock(prod.id, 25)}
                          disabled={restockingId === prod.id}
                          className={`px-3 py-1.5 rounded-xl font-semibold text-xs flex items-center gap-1 cursor-pointer transition-colors ${
                            isLowStock
                              ? 'bg-rose-600 hover:bg-rose-700 text-white'
                              : 'bg-[#F8FAFC] hover:bg-slate-100 text-[#059669] border border-slate-200'
                          }`}
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>{t('seller.quickRestockBtn')}</span>
                        </button>
                        <button
                          onClick={() => onRestock(prod.id, 50)}
                          disabled={restockingId === prod.id}
                          className="px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 text-xs font-semibold tabular-nums text-slate-700 border border-slate-200 cursor-pointer transition-colors"
                        >
                          +50
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {onEditProduct && (
                          <button
                            type="button"
                            onClick={() => onEditProduct(prod)}
                            title="Edit Product Details, Brand, SKU & SEO"
                            className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onManageVariants?.(prod)}
                          title="Manage Color & Size Variants"
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#059669] border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>{prod.has_variants ? 'Variants' : '+ Variants'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenGallery(prod)}
                          title="Manage Product Gallery"
                          className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] border border-indigo-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Photos</span>
                        </button>
                        <button
                          onClick={() => onToggleStock(prod.id)}
                          className="p-1.5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 cursor-pointer transition-colors"
                        >
                          <ToggleRight className={`w-4 h-4 ${prod.in_stock ? 'text-[#059669]' : 'text-slate-400'}`} />
                        </button>
                        <button
                          onClick={() => onRequestDelete(prod)}
                          className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
