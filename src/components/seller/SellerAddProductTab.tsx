import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Palette,
  Plus,
  PlusCircle,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { translateCategoryName, TranslatorFn } from '../../i18n';
import { Category, Language, Product, Vendor } from '../../types';
import { getCategoryUnitProfile, isEdibleCategorySlugInTree } from '../../utils';
import ProductImageUploadGrid from './ProductImageUploadGrid';
import StorefrontPlacementCard, { StorefrontPlacementFlags } from './StorefrontPlacementCard';
import FreshFoodDetailsCard from './FreshFoodDetailsCard';

const PRESET_COLORS = [
  { name: 'Black', code: '#0F172A' },
  { name: 'White', code: '#FFFFFF' },
  { name: 'Red', code: '#EF4444' },
  { name: 'Blue', code: '#3B82F6' },
  { name: 'Navy', code: '#1E3A8A' },
  { name: 'Green', code: '#10B981' },
  { name: 'Yellow', code: '#F59E0B' },
  { name: 'Gray', code: '#6B7280' },
  { name: 'Beige', code: '#F5F5DC' },
];

const PRESET_CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const PRESET_SHOE_SIZES = ['38', '39', '40', '41', '42', '43', '44'];

export interface FormVariantItem {
  id?: string;
  sku?: string;
  color?: string;
  color_code?: string;
  size?: string;
  weight?: string;
  attributes?: Record<string, string>;
  price?: number;
  original_price?: number;
  stock?: number;
  image_url?: string;
  is_active?: boolean;
}

interface SellerAddProductTabProps {
  effectiveVendor: Vendor;
  categories: Category[];
  loadingCategories: boolean;
  lastAddedProduct: Product | null;
  productName: string;
  setProductName: (v: string) => void;
  categorySlug: string;
  setCategorySlug: (v: string) => void;
  unit: string;
  setUnit: (v: string) => void;
  originalPrice: number | '';
  setOriginalPrice: (v: number | '') => void;
  discountedPrice: number | '';
  setDiscountedPrice: (v: number | '') => void;
  stockCount: number | '';
  setStockCount: (v: number | '') => void;
  isOrganic: boolean;
  setIsOrganic: (v: boolean) => void;
  unitLabel?: string;
  setUnitLabel?: (v: string) => void;
  isVeg?: boolean | null;
  setIsVeg?: (v: boolean | null) => void;
  prepOrHarvestNote?: string;
  setPrepOrHarvestNote?: (v: string) => void;
  placementFlags?: StorefrontPlacementFlags;
  setPlacementFlags?: (next: StorefrontPlacementFlags) => void;
  hasVariants?: boolean;
  setHasVariants?: (v: boolean) => void;
  variantsList?: FormVariantItem[];
  setVariantsList?: React.Dispatch<React.SetStateAction<FormVariantItem[]>>;
  description: string;
  setDescription: (v: string) => void;
  productBrand?: string;
  setProductBrand?: (v: string) => void;
  productSku?: string;
  setProductSku?: (v: string) => void;
  productOrigin?: string;
  setProductOrigin?: (v: string) => void;
  productVideoUrl?: string;
  setProductVideoUrl?: (v: string) => void;
  productMetaTitle?: string;
  setProductMetaTitle?: (v: string) => void;
  productMetaDescription?: string;
  setProductMetaDescription?: (v: string) => void;
  productStatus?: 'SUBMITTED' | 'DRAFT';
  setProductStatus?: (v: 'SUBMITTED' | 'DRAFT') => void;
  extraCategorySlugs?: string[];
  setExtraCategorySlugs?: React.Dispatch<React.SetStateAction<string[]>>;
  customImageUrl: string;
  setCustomImageUrl: (v: string) => void;
  uploadingPrimaryImg: boolean;
  galleryUrls: string[];
  setGalleryUrls: React.Dispatch<React.SetStateAction<string[]>>;
  galleryUrlInput: string;
  setGalleryUrlInput: (v: string) => void;
  uploadingGalleryImg: boolean;
  selectedSections?: string[];
  toggleSection?: (section: string) => void;
  submittingProduct: boolean;
  language: Language;
  formatPrice: (n: number) => string;
  t: TranslatorFn;
  onPrimaryImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGalleryImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddGalleryUrl: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function SellerAddProductTab({
  effectiveVendor,
  categories = [],
  loadingCategories,
  lastAddedProduct,
  productName,
  setProductName,
  categorySlug,
  setCategorySlug,
  unit,
  setUnit,
  originalPrice,
  setOriginalPrice,
  discountedPrice,
  setDiscountedPrice,
  stockCount,
  setStockCount,
  isOrganic,
  setIsOrganic,
  unitLabel = '',
  setUnitLabel,
  isVeg = null,
  setIsVeg,
  prepOrHarvestNote = '',
  setPrepOrHarvestNote,
  placementFlags = { showInNearby: true, isTrending: false, isNewArrival: true, isHotDeal: false },
  setPlacementFlags,
  hasVariants = false,
  setHasVariants,
  variantsList = [],
  setVariantsList,
  description,
  setDescription,
  productBrand = '',
  setProductBrand,
  productSku = '',
  setProductSku,
  productOrigin = '',
  setProductOrigin,
  productVideoUrl = '',
  setProductVideoUrl,
  productMetaTitle = '',
  setProductMetaTitle,
  productMetaDescription = '',
  setProductMetaDescription,
  productStatus = 'SUBMITTED',
  setProductStatus,
  extraCategorySlugs = [],
  setExtraCategorySlugs,
  customImageUrl,
  setCustomImageUrl,
  uploadingPrimaryImg,
  galleryUrls = [],
  setGalleryUrls,
  galleryUrlInput,
  setGalleryUrlInput,
  uploadingGalleryImg,
  selectedSections = [],
  toggleSection,
  submittingProduct,
  language,
  formatPrice,
  t,
  onPrimaryImageUpload,
  onGalleryImageUpload,
  onAddGalleryUrl,
  onSubmit,
}: SellerAddProductTabProps) {
  const safeCategories = Array.isArray(categories) ? categories : [];
  const safeVariantsList = Array.isArray(variantsList) ? variantsList : [];
  const safeGalleryUrls = Array.isArray(galleryUrls) ? galleryUrls : [];
  const safeSelectedSections = Array.isArray(selectedSections) ? selectedSections : [];
  const [previewImgError, setPreviewImgError] = useState(false);
  const sellingPriceInputRef = useRef<HTMLInputElement | null>(null);
  const [discountHighlight, setDiscountHighlight] = useState(false);
  const [selectedBuilderColors, setSelectedBuilderColors] = useState<Array<{ name: string; code: string }>>([]);
  const [selectedBuilderSizes, setSelectedBuilderSizes] = useState<string[]>([]);
  const [selectedBuilderWeights, setSelectedBuilderWeights] = useState<string[]>([]);
  const [customAttrName, setCustomAttrName] = useState('');
  const [customAttrValueText, setCustomAttrValueText] = useState('');
  const [customColorName, setCustomColorName] = useState('');
  const [customColorCode, setCustomColorCode] = useState('#059669');
  const [customSizeText, setCustomSizeText] = useState('');
  const [customWeightText, setCustomWeightText] = useState('');

  useEffect(() => {
    setPreviewImgError(false);
  }, [customImageUrl]);

  const toggleBuilderColor = (c: { name: string; code: string }) => {
    setSelectedBuilderColors((prev) =>
      prev.some((item) => item.name.toLowerCase() === c.name.toLowerCase())
        ? prev.filter((item) => item.name.toLowerCase() !== c.name.toLowerCase())
        : [...prev, c]
    );
  };

  const addCustomColor = () => {
    if (!customColorName.trim()) return;
    const newC = { name: customColorName.trim(), code: customColorCode || '#059669' };
    if (!selectedBuilderColors.some((item) => item.name.toLowerCase() === newC.name.toLowerCase())) {
      setSelectedBuilderColors((prev) => [...prev, newC]);
    }
    setCustomColorName('');
  };

  const toggleBuilderSize = (s: string) => {
    setSelectedBuilderSizes((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s]
    );
  };

  const addCustomSize = () => {
    if (!customSizeText.trim()) return;
    const s = customSizeText.trim();
    if (!selectedBuilderSizes.includes(s)) {
      setSelectedBuilderSizes((prev) => [...prev, s]);
    }
    setCustomSizeText('');
  };

  const toggleBuilderWeight = (w: string) => {
    setSelectedBuilderWeights((prev) =>
      prev.includes(w) ? prev.filter((item) => item !== w) : [...prev, w]
    );
  };

  const addCustomWeight = () => {
    if (!customWeightText.trim()) return;
    const w = customWeightText.trim();
    if (!selectedBuilderWeights.includes(w)) {
      setSelectedBuilderWeights((prev) => [...prev, w]);
    }
    setCustomWeightText('');
  };

  const generateCombinations = () => {
    if (!setVariantsList) return;
    const colors = selectedBuilderColors.length > 0 ? selectedBuilderColors : [{ name: '', code: '' }];
    const sizes = selectedBuilderSizes.length > 0 ? selectedBuilderSizes : [''];
    const weights = selectedBuilderWeights.length > 0 ? selectedBuilderWeights : [''];
    const extraVals =
      customAttrName.trim() && customAttrValueText.trim()
        ? customAttrValueText.split(',').map((s) => s.trim()).filter(Boolean)
        : [''];

    const newRows: FormVariantItem[] = [];
    let idxCounter = 1;
    colors.forEach((c) => {
      sizes.forEach((s) => {
        weights.forEach((w) => {
          extraVals.forEach((ev) => {
            const skuBase = productSku?.trim() || 'VAR';
            const attrs: Record<string, string> = {};
            if (customAttrName.trim() && ev) {
              attrs[customAttrName.trim()] = ev;
            }
            newRows.push({
              sku: `${skuBase}-V${idxCounter++}`,
              color: c.name || undefined,
              color_code: c.code || undefined,
              size: s || undefined,
              weight: w || undefined,
              ...(Object.keys(attrs).length > 0 ? { attributes: attrs } : {}),
              price: Number(discountedPrice) || 100,
              original_price: Number(originalPrice) || Number(discountedPrice) || 100,
              stock: Number(stockCount) || 20,
              is_active: true,
            });
          });
        });
      });
    });

    setVariantsList(newRows);
  };

  const updateVariantRow = (index: number, patch: Partial<FormVariantItem>) => {
    if (!setVariantsList) return;
    setVariantsList((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row))
    );
  };

  const removeVariantRow = (index: number) => {
    if (!setVariantsList) return;
    setVariantsList((prev) => prev.filter((_, i) => i !== index));
  };

  const orig = typeof originalPrice === 'number' ? originalPrice : 0;
  const disc = typeof discountedPrice === 'number' ? discountedPrice : 0;
  const discountPercent = orig > disc && orig > 0 ? Math.round(((orig - disc) / orig) * 100) : 0;
  const isEdibleCategory = isEdibleCategorySlugInTree(categorySlug, safeCategories);
  const unitProfile = getCategoryUnitProfile(categorySlug, safeCategories);
  const selectedCategoryObj = (() => {
    for (const cat of safeCategories) {
      if (cat.slug === categorySlug) return cat;
      const sub = Array.isArray(cat.subcategories)
        ? cat.subcategories.find((s) => s.slug === categorySlug)
        : undefined;
      if (sub) return sub;
    }
    return undefined;
  })();

  return (
    <div>
      {lastAddedProduct && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-950 text-base">
                {lastAddedProduct.status === 'SUBMITTED'
                  ? language === 'ne'
                    ? 'सामान एडमिन स्वीकृतिको लागि पेश गरियो!'
                    : 'Product Submitted (Pending Admin Approval)'
                  : lastAddedProduct.status === 'DRAFT'
                    ? 'Product Saved as Draft'
                    : language === 'ne'
                      ? 'सामान ग्राहक पसलमा प्रकाशित भयो!'
                      : 'Product Published to Customer Store!'}
              </h3>
              <p className="text-sm text-emerald-800">
                "{lastAddedProduct.name}" ({formatPrice(lastAddedProduct.discounted_price)})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {lastAddedProduct.status === 'APPROVED' ? (
              <Link
                to={`/product/${lastAddedProduct.slug || lastAddedProduct.id}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition-colors"
              >
                <span>{language === 'ne' ? 'सामान पृष्ठ हेर्नुहोस्' : 'View Product Page'}</span>
                <ExternalLink className="w-4 h-4" />
              </Link>
            ) : (
              <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold">
                {lastAddedProduct.status === 'DRAFT'
                  ? 'Saved as Draft (Not Visible to Customers)'
                  : 'Pending Admin Approval — Live After Admin Approves'}
              </span>
            )}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
          <div className="flex items-start sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-200 flex-wrap">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{t('seller.createTitle')}</h2>
              <p className="text-sm text-slate-600">
                {productStatus === 'DRAFT'
                  ? language === 'ne'
                    ? 'ड्राफ्टको रूपमा सुरक्षित गर्नुहोस्; पछि एडमिन स्वीकृतिको लागि पेश गर्न सकिन्छ।'
                    : 'Save product details as a private draft before submitting for admin approval.'
                  : language === 'ne'
                    ? 'सामान विवरण भर्नुहोस् — एडमिन स्वीकृति पछि ग्राहक स्टोरमा देखिनेछ।'
                    : 'Fill in product details to submit for admin approval before going live.'}
              </p>
            </div>
            <span
              data-testid="seller-submission-status-badge"
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border shrink-0 ${
                productStatus === 'DRAFT'
                  ? 'text-slate-700 bg-slate-100 border-slate-200'
                  : 'text-amber-700 bg-amber-50 border-amber-200'
              }`}
            >
              {productStatus === 'DRAFT' ? 'Draft Mode (Not Live)' : 'Admin Approval Gate Active'}
            </span>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                {t('seller.productName')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={productName ?? ''}
                onChange={(e) => setProductName(e.target.value)}
                placeholder={
                  language === 'ne' ? 'जस्तै: अर्गानिक फुजी स्याउ' : 'e.g. Premium Cotton T-Shirt, Running Shoes'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="product-category-select" className="block text-sm font-bold text-slate-700">
                    {t('seller.category')} <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-slate-500">
                    {language === 'ne' ? 'प्रशासक द्वारा निर्धारित' : 'Admin managed'}
                  </span>
                </div>
                <select
                  id="product-category-select"
                  value={categorySlug ?? ''}
                  onChange={(e) => {
                    const nextSlug = e.target.value;
                    const nextMode = getCategoryUnitProfile(nextSlug, safeCategories).mode;
                    setCategorySlug(nextSlug);
                    setExtraCategorySlugs?.((prev) => prev.filter((s) => s !== nextSlug));
                    if (!isEdibleCategorySlugInTree(nextSlug, safeCategories)) {
                      setIsOrganic(false);
                      setIsVeg?.(null);
                      setUnitLabel?.('');
                      setPrepOrHarvestNote?.('');
                    }
                    if (nextMode !== unitProfile.mode) {
                      setUnit('');
                    }
                  }}
                  disabled={loadingCategories && safeCategories.length === 0}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {safeCategories.length === 0 ? (
                    <option value="">
                      {loadingCategories ? 'Loading categories...' : 'No categories available'}
                    </option>
                  ) : (
                    safeCategories.map((cat) =>
                      Array.isArray(cat.subcategories) && cat.subcategories.length > 0 ? (
                        <optgroup key={cat.id} label={`📁 ${translateCategoryName(cat.slug, cat.name, language)}`}>
                          <option value={cat.slug}>
                            {translateCategoryName(cat.slug, cat.name, language)} (General / Main)
                          </option>
                          {cat.subcategories.map((sub: Category) => (
                            <option key={sub.id} value={sub.slug}>
                              &nbsp;&nbsp;&nbsp;&nbsp;↳ {translateCategoryName(sub.slug, sub.name, language)}
                            </option>
                          ))}
                        </optgroup>
                      ) : (
                        <option key={cat.id} value={cat.slug}>
                          📁 {translateCategoryName(cat.slug, cat.name, language)}
                        </option>
                      )
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {language === 'ne' ? unitProfile.labelNe : unitProfile.label}
                </label>
                <input
                  type="text"
                  value={unit ?? ''}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder={unitProfile.placeholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-emerald-500"
                />
                {unitProfile.presets.length > 0 && (
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    {unitProfile.presets.map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnit(unit === u ? '' : u)}
                        className={`text-xs px-2.5 py-0.5 rounded cursor-pointer ${
                          unit === u ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  {t('seller.sellingPrice')} <span className="text-red-500">*</span>
                </label>
                <input
                  ref={sellingPriceInputRef}
                  type="number"
                  min="1"
                  required
                  value={discountedPrice ?? ''}
                  onChange={(e) => {
                    setDiscountedPrice(e.target.value ? Number(e.target.value) : '');
                    setDiscountHighlight(false);
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border text-slate-900 text-sm tabular-nums focus:outline-none focus:border-emerald-500 ${
                    discountHighlight ? 'border-amber-500 ring-2 ring-amber-400/50 bg-amber-50/40' : 'border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">{t('seller.mrpPrice')}</label>
                <input
                  type="number"
                  min="1"
                  value={originalPrice ?? ''}
                  onChange={(e) => setOriginalPrice(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm tabular-nums focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">{t('seller.stockInventory')}</label>
                <input
                  type="number"
                  min="0"
                  value={stockCount ?? ''}
                  onChange={(e) => setStockCount(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm tabular-nums focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Storefront Placement & Target Sections */}
            {setPlacementFlags && (
              <StorefrontPlacementCard
                value={placementFlags}
                onChange={setPlacementFlags}
                regularPrice={originalPrice}
                sellingPrice={discountedPrice}
                onFocusDiscountPrice={() => {
                  setDiscountHighlight(true);
                  sellingPriceInputRef.current?.focus();
                  sellingPriceInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
              />
            )}

            {/* Fresh Food & Produce Details (auto-shown for edible categories) */}
            {isEdibleCategory && (
              <FreshFoodDetailsCard
                unitLabel={unitLabel}
                setUnitLabel={(v) => setUnitLabel?.(v)}
                isOrganic={Boolean(isOrganic)}
                setIsOrganic={setIsOrganic}
                isVeg={isVeg}
                setIsVeg={(v) => setIsVeg?.(v)}
                prepOrHarvestNote={prepOrHarvestNote}
                setPrepOrHarvestNote={(v) => setPrepOrHarvestNote?.(v)}
                onSyncLegacyUnit={(v) => {
                  if (!unit.trim()) setUnit(v);
                }}
              />
            )}

            {/* Product Type & Multiple Variations Builder Card (Simple vs Variable Product) */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {language === 'ne' ? 'प्रोडक्ट प्रकार र भेरिएसन (Simple / Variable)' : 'Product Type & Multiple Variations'}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {language === 'ne'
                        ? 'Simple वा Variable छानेर रङ, साइज, तौल वा क्षमताका प्रकार थप्नुहोस्'
                        : 'Select Variable Product to configure Color, Size, Weight, Capacity, or custom attributes'}
                    </p>
                  </div>
                </div>

                <div className="inline-flex rounded-xl bg-slate-200/80 p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setHasVariants?.(false);
                      setVariantsList?.([]);
                    }}
                    className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                      !hasVariants ? 'bg-white text-[#059669] shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Simple Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasVariants?.(true)}
                    className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                      hasVariants ? 'bg-white text-[#059669] shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Variable Product
                  </button>
                </div>
              </div>

              {hasVariants && (
                <div className="pt-3 border-t border-slate-200 space-y-4">
                  {/* Step A: Colors Selection */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-600">
                      1. Available Colors ({selectedBuilderColors.length} selected)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {PRESET_COLORS.map((c) => {
                        const isChosen = selectedBuilderColors.some(
                          (item) => item.name.toLowerCase() === c.name.toLowerCase()
                        );
                        return (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => toggleBuilderColor(c)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 border transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                              style={{ backgroundColor: c.code }}
                            />
                            <span>{c.name}</span>
                            {isChosen && <Check className="w-3 h-3 text-emerald-600 ml-1" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Color Input */}
                    <div className="flex items-center gap-2 pt-1 max-w-sm">
                      <input
                        type="text"
                        placeholder="Custom color (e.g. Maroon)"
                        value={customColorName ?? ''}
                        onChange={(e) => setCustomColorName(e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                      <input
                        type="color"
                        value={customColorCode ?? '#000000'}
                        onChange={(e) => setCustomColorCode(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-white border border-slate-200 cursor-pointer p-0.5 shrink-0"
                        title="Pick Color"
                      />
                      <button
                        type="button"
                        onClick={addCustomColor}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold cursor-pointer shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Step B: Sizes Selection */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-600">
                      2. Available Sizes ({selectedBuilderSizes.length} selected)
                    </label>

                    {/* Clothing Presets */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] text-slate-500 font-semibold mr-1">Apparel:</span>
                      {PRESET_CLOTHING_SIZES.map((sz) => {
                        const isChosen = selectedBuilderSizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => toggleBuilderSize(sz)}
                            className={`min-w-[36px] px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>

                    {/* Shoes Presets */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      <span className="text-[11px] text-slate-500 font-semibold mr-1">Shoes:</span>
                      {PRESET_SHOE_SIZES.map((sz) => {
                        const isChosen = selectedBuilderSizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => toggleBuilderSize(sz)}
                            className={`min-w-[36px] px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Size Input */}
                    <div className="flex items-center gap-2 pt-1 max-w-sm">
                      <input
                        type="text"
                        placeholder="Custom size (e.g. 500g, Free Size, 128GB)"
                        value={customSizeText ?? ''}
                        onChange={(e) => setCustomSizeText(e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={addCustomSize}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold cursor-pointer shrink-0"
                      >
                        Add Size
                      </button>
                    </div>
                  </div>

                  {/* Step B2: Weight / Capacity & Custom Attribute */}
                  <div className="space-y-2 pt-2 border-t border-slate-200/70">
                    <label className="block text-xs font-bold text-slate-600">
                      3. Weight / Capacity Options ({selectedBuilderWeights.length} selected)
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {['250 g', '500 g', '1 kg', '1 L', '2 L', '5 L'].map((wVal) => {
                        const isChosen = selectedBuilderWeights.includes(wVal);
                        return (
                          <button
                            key={wVal}
                            type="button"
                            onClick={() => toggleBuilderWeight(wVal)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                              isChosen
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-700 hover:text-slate-900'
                            }`}
                          >
                            {wVal}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Custom weight/capacity (e.g. 750 ml)"
                        value={customWeightText}
                        onChange={(e) => setCustomWeightText(e.target.value)}
                        className="w-56 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={addCustomWeight}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold cursor-pointer"
                      >
                        Add Weight/Cap.
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Optional custom attribute name (e.g. Material, Storage)"
                        value={customAttrName}
                        onChange={(e) => setCustomAttrName(e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                      <input
                        type="text"
                        placeholder="Comma-separated values (e.g. Cotton, Linen)"
                        value={customAttrValueText}
                        onChange={(e) => setCustomAttrValueText(e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Step C: Generate Combinations Button */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={generateCombinations}
                        className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-all active:scale-95"
                      >
                        <Layers className="w-4 h-4" />
                        <span>Generate Combinations</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setVariantsList?.((prev) => [
                            ...(Array.isArray(prev) ? prev : []),
                            {
                              sku: `${productSku?.trim() || 'VAR'}-V${(prev?.length || 0) + 1}`,
                              color: '',
                              size: '',
                              weight: '',
                              original_price: Number(originalPrice) || Number(discountedPrice) || 100,
                              price: Number(discountedPrice) || 100,
                              stock: Number(stockCount) || 20,
                              is_active: true,
                            },
                          ])
                        }
                        className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs cursor-pointer"
                      >
                        + Add Row
                      </button>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">
                      {(variantsList || []).length} variant row{(variantsList || []).length === 1 ? '' : 's'} configured
                    </span>
                  </div>

                  {/* Step D: Variant Table List */}
                  {Array.isArray(variantsList) && variantsList.length > 0 && (
                    <div className="rounded-xl border border-slate-200 overflow-x-auto max-h-[340px] overflow-y-auto">
                      <table className="w-full text-xs text-left text-slate-700">
                        <thead className="bg-slate-100 text-slate-600 font-semibold text-[10px] border-b border-slate-200 sticky top-0 z-10">
                          <tr>
                            <th className="p-2.5">Variant Attributes</th>
                            <th className="p-2.5">SKU</th>
                            <th className="p-2.5">Regular (NPR)</th>
                            <th className="p-2.5">Selling (NPR)</th>
                            <th className="p-2.5">Stock</th>
                            <th className="p-2.5">Image URL</th>
                            <th className="p-2.5 text-center">Active</th>
                            <th className="p-2.5 text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {variantsList.map((row, idx) => {
                            const extraLabels = row.attributes ? Object.entries(row.attributes).map(([k, v]) => `${k}: ${v}`) : [];
                            return (
                            <tr key={idx} className="hover:bg-slate-50">
                              <td className="p-2.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {row.color_code && (
                                    <span
                                      className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                                      style={{ backgroundColor: row.color_code }}
                                    />
                                  )}
                                  <span className="font-bold text-slate-900">
                                    {[row.color, row.size, row.weight, ...extraLabels].filter(Boolean).join(' / ') || `Variant #${idx + 1}`}
                                  </span>
                                </div>
                              </td>
                              <td className="p-2.5">
                                <input
                                  type="text"
                                  value={row.sku ?? ''}
                                  onChange={(e) => updateVariantRow(idx, { sku: e.target.value })}
                                  className="w-24 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-900 font-mono text-[11px] focus:outline-none focus:border-emerald-500"
                                />
                              </td>
                              <td className="p-2.5">
                                <input
                                  type="number"
                                  min="1"
                                  value={row.original_price ?? ''}
                                  onChange={(e) => updateVariantRow(idx, { original_price: Number(e.target.value) })}
                                  className="w-20 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-900 tabular-nums text-xs focus:outline-none focus:border-emerald-500"
                                />
                              </td>
                              <td className="p-2.5">
                                <input
                                  type="number"
                                  min="1"
                                  value={row.price ?? ''}
                                  onChange={(e) => updateVariantRow(idx, { price: Number(e.target.value) })}
                                  className="w-20 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-900 tabular-nums text-xs focus:outline-none focus:border-emerald-500"
                                />
                              </td>
                              <td className="p-2.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={row.stock ?? ''}
                                  onChange={(e) => updateVariantRow(idx, { stock: Number(e.target.value) })}
                                  className="w-16 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-900 tabular-nums text-xs focus:outline-none focus:border-emerald-500"
                                />
                              </td>
                              <td className="p-2.5">
                                <input
                                  type="text"
                                  placeholder="https://..."
                                  value={row.image_url ?? ''}
                                  onChange={(e) => updateVariantRow(idx, { image_url: e.target.value })}
                                  className="w-28 sm:w-36 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-900 text-[11px] focus:outline-none focus:border-emerald-500"
                                />
                              </td>
                              <td className="p-2.5 text-center">
                                <input
                                  type="checkbox"
                                  checked={Boolean(row.is_active !== false)}
                                  onChange={(e) => updateVariantRow(idx, { is_active: e.target.checked })}
                                  className="w-3.5 h-3.5 rounded text-emerald-600 bg-slate-100 border-slate-300 cursor-pointer"
                                />
                              </td>
                              <td className="p-2.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => removeVariantRow(idx)}
                                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                                  title="Delete variant"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          );})}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <ProductImageUploadGrid
                images={[customImageUrl, ...galleryUrls].filter(Boolean)}
                onChange={(newImages) => {
                  setCustomImageUrl(newImages[0] || '');
                  setGalleryUrls(newImages.slice(1));
                }}
                maxImages={6}
                disabled={submittingProduct}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">{t('seller.productDesc')}</label>
              <textarea
                rows={2}
                value={description ?? ''}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Catalog & SEO Metadata */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Catalog, Origin, Status &amp; SEO Metadata
                </h4>
                <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  Admin Approval Gate Active
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Brand</label>
                  <input
                    type="text"
                    value={productBrand}
                    onChange={(e) => setProductBrand?.(e.target.value)}
                    placeholder="e.g. Himalayan Fresh"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">SKU / Product Code</label>
                  <input
                    type="text"
                    value={productSku}
                    onChange={(e) => setProductSku?.(e.target.value)}
                    placeholder="e.g. SKU-1024 (auto if blank)"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Product Origin</label>
                  <input
                    type="text"
                    value={productOrigin}
                    onChange={(e) => setProductOrigin?.(e.target.value)}
                    placeholder="e.g. Mustang, Nepal"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Submission Status</label>
                  <select
                    value={productStatus}
                    onChange={(e) => setProductStatus?.(e.target.value === 'DRAFT' ? 'DRAFT' : 'SUBMITTED')}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="SUBMITTED">Submit for Admin Approval (Pending)</option>
                    <option value="DRAFT">Save as Draft</option>
                  </select>
                </div>
              </div>

              {safeCategories.length > 0 && setExtraCategorySlugs && (() => {
                const flatExtraCats: Array<{ slug: string; label: string }> = [];
                for (const c of safeCategories) {
                  flatExtraCats.push({
                    slug: c.slug,
                    label: translateCategoryName(c.slug, c.name, language),
                  });
                  if (Array.isArray(c.subcategories)) {
                    for (const sub of c.subcategories) {
                      flatExtraCats.push({
                        slug: sub.slug,
                        label: `${translateCategoryName(c.slug, c.name, language)} › ${translateCategoryName(sub.slug, sub.name, language)}`,
                      });
                    }
                  }
                }
                const selectable = flatExtraCats.filter((c) => c.slug !== categorySlug);
                if (selectable.length === 0) return null;
                return (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Assign Additional Categories (Multi-Category)
                    </label>
                    <div
                      data-testid="multi-category-pills"
                      className="flex flex-wrap gap-2 p-2.5 rounded-xl bg-white border border-slate-200"
                    >
                      {selectable.map((c) => {
                        const active = extraCategorySlugs.includes(c.slug);
                        return (
                          <label
                            key={c.slug}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                              active
                                ? 'bg-emerald-50 text-[#059669] border-emerald-400'
                                : 'bg-slate-50/70 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={() =>
                                setExtraCategorySlugs((prev) =>
                                  prev.includes(c.slug)
                                    ? prev.filter((s) => s !== c.slug)
                                    : Array.from(new Set([...prev, c.slug]))
                                )
                              }
                              className="w-3.5 h-3.5 accent-[#059669] shrink-0"
                            />
                            <span>{c.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Product Video URL</label>
                  <input
                    type="url"
                    value={productVideoUrl}
                    onChange={(e) => setProductVideoUrl?.(e.target.value)}
                    placeholder="https://... (MP4/YouTube)"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">SEO Meta Title</label>
                  <input
                    type="text"
                    value={productMetaTitle}
                    onChange={(e) => setProductMetaTitle?.(e.target.value)}
                    placeholder="Custom search engine title"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">SEO Meta Description</label>
                <input
                  type="text"
                  value={productMetaDescription}
                  onChange={(e) => setProductMetaDescription?.(e.target.value)}
                  placeholder="Short search snippet for SEO"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingProduct}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-base shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {submittingProduct ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{productStatus === 'DRAFT' ? 'Saving Draft...' : 'Submitting for Approval...'}</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" />
                  <span>{productStatus === 'DRAFT' ? 'Save Product as Draft' : 'Submit Product for Approval'}</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 sticky top-36">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-extrabold text-emerald-600 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                {t('seller.livePreview')}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">{t('seller.realtime')}</span>
            </div>

            <div className="space-y-4">
              <div className="aspect-square rounded-xl bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center p-4">
                {customImageUrl && !previewImgError ? (
                  <img
                    src={customImageUrl}
                    alt={productName || 'Preview'}
                    onError={() => setPreviewImgError(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center text-slate-400">
                    <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">{t('seller.noImageYet')}</p>
                  </div>
                )}
              </div>

              <div>
                <span className="text-xs text-emerald-600 font-semibold">
                  {selectedCategoryObj?.name || 'General'}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {productName || t('seller.previewFallbackName')}
                </h3>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                  {description || t('seller.previewFallbackDesc')}
                </p>
              </div>

              {hasVariants && variantsList.length > 0 && (
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-[10px] font-bold text-slate-500 block mb-1">
                    Variants Preview ({variantsList.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {variantsList.slice(0, 6).map((v, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white text-slate-700 tabular-nums text-[11px] border border-slate-200">
                        {v.color_code && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: v.color_code }} />}
                        <span>{[v.color, v.size].filter(Boolean).join('/') || `V${i + 1}`}</span>
                      </span>
                    ))}
                    {variantsList.length > 6 && (
                      <span className="text-[11px] text-slate-500 py-0.5">+{variantsList.length - 6} more</span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-baseline gap-2 pt-2 border-t border-slate-200">
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {formatPrice(disc || 0)}
                </span>
                {orig > disc && (
                  <span className="text-sm text-slate-400 line-through tabular-nums">
                    {formatPrice(orig)}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-200">
                <span>
                  {t('seller.stock')}: <strong className="text-slate-900 tabular-nums">{stockCount || 0}</strong>
                </span>
                {Boolean(unit?.trim()) && (
                  <span>
                    {unitProfile.mode === 'grocery' ? t('seller.unit') : 'Spec'}:{' '}
                    <strong className="text-slate-900">{unit}</strong>
                  </span>
                )}
                {isEdibleCategory && isOrganic && (
                  <span className="text-emerald-600 font-semibold">{t('seller.organicBadge')}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
