import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context';
import { useProductDetail } from '../../hooks';
import ProductCard from '../../components/common/ProductCard';
import ProductZoomGallery from '../../components/products/ProductZoomGallery';
import StoreComparisonPanel from '../../components/products/StoreComparisonPanel';
import { ErrorAlert } from '../../components/feedback/ErrorAlert';
import { translateCategoryName } from '../../i18n';
import { Product, ProductVariant } from '../../types';
import {
  isEdibleCategoryDescriptor,
  resolveMediaUrl,
  resolveOptionalMediaUrl,
  handleMediaImageError,
  formatNepalPhoneDisplay,
  getTelHref,
  getWhatsAppHref,
} from '../../utils';
import {
  Star,
  Clock,
  ShieldCheck,
  Store,
  Heart,
  Plus,
  Minus,
  ArrowLeft,
  Truck,
  Share2,
  MapPin,
  CheckCircle2,
  MessageSquarePlus,
  Sparkles,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Phone,
  MessageCircle,
  RotateCcw,
  Wallet,
  Tag,
  ShoppingCart,
  ShoppingBag,
  ExternalLink,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    cart,
    user,
    setLoginModalOpen,
    addToCart,
    updateCartQuantity,
    isWishlisted,
    toggleWishlist,
    showToast,
    getDistanceToVendor,
    currentAddress,
    customerCoordinates,
    setLocationModalOpen,
    t,
    formatPrice,
    language
  } = useApp();

  const {
    product,
    similarProducts,
    storeOffers,
    reviews,
    avgRating,
    loading,
    error,
    reviewsError,
    reload: loadProductAndReviews,
    submitReview,
  } = useProductDetail(id, customerCoordinates);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedExtraAttrs, setSelectedExtraAttrs] = useState<Record<string, string>>({});
  const [colorWarning, setColorWarning] = useState(false);
  const [sizeWarning, setSizeWarning] = useState(false);

  const [buyQuantity, setBuyQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description');
  const similarScrollRef = React.useRef<HTMLDivElement | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [bundleChecked, setBundleChecked] = useState<Record<string, boolean>>({});
  const [addingBundle, setAddingBundle] = useState(false);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Color helper mappings
  const getColorStyle = (name: string, code?: string) => {
    if (code && (code.startsWith('#') || code.startsWith('rgb') || code.startsWith('hsl'))) {
      return { backgroundColor: code };
    }
    const standardColors: Record<string, string> = {
      black: '#0F172A',
      white: '#FFFFFF',
      red: '#EF4444',
      blue: '#3B82F6',
      navy: '#1E3A8A',
      'navy blue': '#1E3A8A',
      green: '#10B981',
      emerald: '#059669',
      yellow: '#F59E0B',
      amber: '#D97706',
      gray: '#6B7280',
      grey: '#6B7280',
      silver: '#E2E8F0',
      gold: '#F59E0B',
      orange: '#F97316',
      purple: '#8B5CF6',
      violet: '#7C3AED',
      pink: '#EC4899',
      rose: '#F43F5E',
      brown: '#78350F',
      beige: '#F5F5DC',
      olive: '#65A30D',
      teal: '#0D9488',
      cyan: '#06B6D4',
      maroon: '#800000',
      coral: '#FF7F50',
    };
    const lower = name.toLowerCase().trim();
    if (standardColors[lower]) {
      return { backgroundColor: standardColors[lower] };
    }
    return { backgroundColor: code || '#059669' };
  };

  const isLightColor = (code?: string, name?: string) => {
    const n = (name || '').toLowerCase().trim();
    if (['white', 'cream', 'ivory', 'beige', 'yellow', 'silver', 'light gray', 'light grey'].includes(n)) return true;
    if (code && code.startsWith('#')) {
      const hex = code.replace('#', '');
      if (hex.length === 6) {
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        return brightness > 180;
      }
    }
    return false;
  };

  // 1. Color Options Extraction from real variant data
  const colorOptions = useMemo(() => {
    const map = new Map<string, { name: string; color_code?: string; image_url?: string; in_stock: boolean }>();
    product?.variants?.forEach((v) => {
      const cName = v.color || v.color_name || v.attributes?.color || v.attributes?.color_name;
      if (cName && typeof cName === 'string') {
        const cCode = v.color_code || v.attributes?.color_code || v.attributes?.color_value;
        const img = v.image_url || v.attributes?.image_url;
        const isAvailable = (v.stock ?? 0) > 0 && v.is_available !== false && v.in_stock !== false;
        if (!map.has(cName)) {
          map.set(cName, { name: cName, color_code: cCode, image_url: img, in_stock: isAvailable });
        } else if (isAvailable) {
          map.get(cName)!.in_stock = true;
        }
      }
    });
    return Array.from(map.values());
  }, [product?.variants]);

  // 2. All Size Options Extraction from real variant data
  const allSizeOptions = useMemo(() => {
    const sizes = new Set<string>();
    product?.variants?.forEach((v) => {
      const sName = v.size || v.attributes?.size;
      if (sName && typeof sName === 'string') sizes.add(sName);
    });
    return Array.from(sizes);
  }, [product?.variants]);

  // 2b. Extra multi-attribute axes (Weight, Capacity, custom attributes)
  const extraAttributeAxes = useMemo(() => {
    const SKIP_KEYS = new Set([
      'name', 'unit', 'color', 'color_name', 'color_code', 'color_value', 'size', 'image_url',
    ]);
    const axesMap = new Map<string, Set<string>>();
    product?.variants?.forEach((v) => {
      if (v.weight && String(v.weight).trim()) {
        if (!axesMap.has('Weight')) axesMap.set('Weight', new Set());
        axesMap.get('Weight')!.add(String(v.weight).trim());
      }
      const attrs = v.attributes || {};
      Object.entries(attrs).forEach(([k, val]) => {
        if (SKIP_KEYS.has(k.toLowerCase()) || val === undefined || val === null) return;
        const cleanVal = String(val).trim();
        if (!cleanVal) return;
        const axisLabel = k.charAt(0).toUpperCase() + k.slice(1);
        if (!axesMap.has(axisLabel)) axesMap.set(axisLabel, new Set());
        axesMap.get(axisLabel)!.add(cleanVal);
      });
    });
    return Array.from(axesMap.entries())
      .map(([name, values]) => ({ name, values: Array.from(values) }))
      .filter((ax) => ax.values.length > 0);
  }, [product?.variants]);

  const hasColorVariants = colorOptions.length > 0;
  const hasSizeVariants = allSizeOptions.length > 0;
  const hasExtraAttrVariants = extraAttributeAxes.length > 0;
  const hasGenericVariants = !hasColorVariants && !hasSizeVariants && !hasExtraAttrVariants && (product?.variants?.length || 0) > 1;

  // 3. Size availability dynamically computed based on selected color
  const sizeAvailabilityForColor = useMemo(() => {
    const map: Record<string, { inStock: boolean; stock: number; variant: ProductVariant | null }> = {};
    allSizeOptions.forEach((sz) => {
      const matching = product?.variants?.find((v) => {
        const cName = v.color || v.color_name || v.attributes?.color || v.attributes?.color_name;
        const sName = v.size || v.attributes?.size;
        const matchesColor = !selectedColor || cName === selectedColor;
        return matchesColor && sName === sz;
      });
      const inStock = matching ? (matching.stock ?? 0) > 0 && matching.in_stock !== false && matching.is_available !== false : false;
      map[sz] = {
        inStock,
        stock: matching?.stock ?? 0,
        variant: matching || null,
      };
    });
    return map;
  }, [product?.variants, allSizeOptions, selectedColor]);

  // 4. Resolve Active Selected Variant matching all chosen attributes
  const getVariantExtraValue = (v: ProductVariant, axisName: string): string => {
    if (axisName.toLowerCase() === 'weight' && v.weight) return String(v.weight).trim();
    const attrs = v.attributes || {};
    const key = Object.keys(attrs).find((k) => k.toLowerCase() === axisName.toLowerCase());
    return key && attrs[key] !== undefined && attrs[key] !== null ? String(attrs[key]).trim() : '';
  };

  const selectedVariant = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) return null;

    const matchesAttrs = (v: ProductVariant) => {
      const cName = v.color || v.color_name || v.attributes?.color || v.attributes?.color_name || '';
      const sName = v.size || v.attributes?.size || '';
      if (hasColorVariants && selectedColor && cName !== selectedColor) return false;
      if (hasSizeVariants && selectedSize && sName !== selectedSize) return false;
      for (const ax of extraAttributeAxes) {
        const chosen = selectedExtraAttrs[ax.name];
        if (chosen && getVariantExtraValue(v, ax.name) !== chosen) return false;
      }
      return true;
    };

    const exactMatch = product.variants.find(matchesAttrs);
    if (exactMatch) return exactMatch;

    return (
      product.variants.find((v) => v.id === selectedVariantId) ||
      product.variants.find((v) => v.is_default) ||
      product.variants[0] ||
      null
    );
  }, [product?.variants, hasColorVariants, hasSizeVariants, extraAttributeAxes, selectedColor, selectedSize, selectedExtraAttrs, selectedVariantId]);

  // Gallery list incorporating primary image, gallery images, and variant-specific images
  const galleryList = useMemo(() => {
    if (!product) return [];
    const list: string[] = [];
    const primary = resolveOptionalMediaUrl(product.image_url);
    if (primary) list.push(primary);
    if (Array.isArray(product.gallery)) {
      product.gallery.forEach((img) => {
        const resolved = resolveOptionalMediaUrl(img);
        if (resolved && !list.includes(resolved)) list.push(resolved);
      });
    }
    // Include variant images so clicking thumbnails works seamlessly
    product.variants?.forEach((v) => {
      const vImg = resolveOptionalMediaUrl(v.image_url || v.attributes?.image_url);
      if (vImg && !list.includes(vImg)) {
        list.push(vImg);
      }
    });
    return list;
  }, [product]);

  // Initialize selected variants on product load
  useEffect(() => {
    setSelectedImageIndex(0);
    setColorWarning(false);
    setSizeWarning(false);

    const vars = product?.variants || [];
    if (vars.length > 0) {
      const preferredVar = vars.find((v) => (v.stock ?? 0) > 0 && v.in_stock !== false) || vars[0];
      const initialColor = preferredVar.color || preferredVar.color_name || preferredVar.attributes?.color || preferredVar.attributes?.color_name || '';
      const initialSize = preferredVar.size || preferredVar.attributes?.size || '';
      setSelectedColor(initialColor);
      setSelectedSize(initialSize);
      const initExtras: Record<string, string> = {};
      extraAttributeAxes.forEach((ax) => {
        const val = getVariantExtraValue(preferredVar, ax.name);
        if (val) initExtras[ax.name] = val;
      });
      setSelectedExtraAttrs(initExtras);
      setSelectedVariantId(preferredVar.id);
    } else {
      setSelectedColor('');
      setSelectedSize('');
      setSelectedExtraAttrs({});
      setSelectedVariantId('');
    }
    setBuyQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product?.id, product?.variants]);

  // Update main image when active selectedVariant has a dedicated image
  useEffect(() => {
    const vImg = resolveOptionalMediaUrl(selectedVariant?.image_url || selectedVariant?.attributes?.image_url);
    if (vImg) {
      const idx = galleryList.indexOf(vImg);
      if (idx !== -1) setSelectedImageIndex(idx);
    }
  }, [selectedVariant?.id]);

  const activeImage = galleryList[selectedImageIndex] || resolveOptionalMediaUrl(product?.image_url) || '';
  const frames360List = useMemo(
    () =>
      (product?.frames_360 || [])
        .map((f) => resolveOptionalMediaUrl(f.image_url))
        .filter((u): u is string => Boolean(u)),
    [product?.frames_360]
  );

  // Exact Sec 10 Recommendation Data Sources (no fabricated fallback overlap)
  const frequentlyBoughtList: Product[] = useMemo(() => {
    const raw = Array.isArray(product?.frequently_bought_together) ? product!.frequently_bought_together! : [];
    return raw.slice(0, 4);
  }, [product?.frequently_bought_together]);

  const sameStoreList: Product[] = useMemo(() => {
    const raw = Array.isArray(product?.same_store_products) ? product!.same_store_products! : [];
    return raw.filter((p) => p.id !== product?.id).slice(0, 8);
  }, [product?.same_store_products, product?.id]);

  const similarItemsList: Product[] = useMemo(() => {
    if (Array.isArray(product?.similar_items) && product!.similar_items!.length > 0) {
      return product!.similar_items!;
    }
    return similarProducts.filter((p) => p.id !== product?.id);
  }, [product?.similar_items, similarProducts, product?.id]);

  const youMightLikeList: Product[] = useMemo(() => {
    if (Array.isArray(product?.you_might_also_like) && product!.you_might_also_like!.length > 0) {
      return product!.you_might_also_like!.slice(0, 10);
    }
    return [];
  }, [product?.you_might_also_like]);

  useEffect(() => {
    if (!product) return;
    const init: Record<string, boolean> = { [product.id]: true };
    frequentlyBoughtList.forEach((p) => {
      init[p.id] = true;
    });
    setBundleChecked(init);
  }, [product?.id, frequentlyBoughtList]);

  const handleAddBundleToCart = async () => {
    if (!product) return;
    const chosen: { productId: string; variantId?: string }[] = [];
    if (bundleChecked[product.id]) {
      chosen.push({ productId: product.id, variantId: selectedVariant?.id });
    }
    frequentlyBoughtList.forEach((p) => {
      if (bundleChecked[p.id]) {
        const defaultVar = p.variants?.find((v) => v.is_default) || p.variants?.[0];
        chosen.push({ productId: p.id, variantId: defaultVar?.id });
      }
    });
    if (chosen.length === 0) {
      showToast('Select at least one item in the bundle', 'info');
      return;
    }
    setAddingBundle(true);
    try {
      for (const item of chosen) {
        await addToCart(item.productId, 1, item.variantId, null);
      }
      showToast(`Added ${chosen.length} bundle items to basket!`, 'success');
    } catch {
      showToast('Some bundle items could not be added', 'error');
    } finally {
      setAddingBundle(false);
    }
  };

  // Only explicitly out of stock if stock is strictly 0 or in_stock/inStock is explicitly false
  const isOutOfStock = useMemo(() => {
    if (!product) return false;
    if (product.stock === 0) return true;
    if (product.in_stock === false) return true;
    if ((product as unknown as Record<string, unknown>).inStock === false) return true;
    return false;
  }, [product]);

  // Specific variant stock status
  const isSelectedVariantOutOfStock = useMemo(() => {
    if (!product) return false;
    if (selectedVariant) {
      if ((selectedVariant.stock ?? 0) <= 0) return true;
      if (selectedVariant.in_stock === false || selectedVariant.is_available === false) return true;
      return false;
    }
    return isOutOfStock;
  }, [product, selectedVariant, isOutOfStock]);

  const currentPrice = selectedVariant ? selectedVariant.price : (product?.discounted_price || 0);
  const originalPrice = selectedVariant ? selectedVariant.original_price : (product?.original_price || currentPrice);
  const savingsAmount = originalPrice > currentPrice ? originalPrice - currentPrice : 0;
  const discountPct = originalPrice > currentPrice && originalPrice > 0
    ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : (product?.discount_percentage || 0);

  const distanceInfo = product
    ? getDistanceToVendor(product)
    : getDistanceToVendor('');

  const cartItem = cart?.items.find(
    (item) => item.product_id === product?.id && item.selected_variant_id === (selectedVariant?.id || selectedVariantId || undefined)
  );
  const quantityInCart = cartItem ? cartItem.quantity : 0;
  const wishlisted = product ? isWishlisted(product.id) : false;

  // Handler: Selecting Color Swatch
  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName);
    setColorWarning(false);

    // Update main product image if this color has a specific image
    const matchingVarWithImg = product?.variants?.find((v) => {
      const c = v.color || v.color_name || v.attributes?.color || v.attributes?.color_name;
      const img = v.image_url || v.attributes?.image_url;
      return c === colorName && Boolean(img);
    });

    const targetImg = matchingVarWithImg?.image_url || matchingVarWithImg?.attributes?.image_url;
    if (targetImg) {
      const resolvedTarget = resolveMediaUrl(targetImg);
      const imgIdx = galleryList.indexOf(resolvedTarget);
      if (imgIdx !== -1) {
        setSelectedImageIndex(imgIdx);
      }
    }

    // Auto-adjust selected size if current selectedSize is out of stock in new color
    if (hasSizeVariants) {
      const variantsInColor = (product?.variants || []).filter((v) => {
        const c = v.color || v.color_name || v.attributes?.color || v.attributes?.color_name;
        return c === colorName;
      });
      const currentSizeStillValid = variantsInColor.some((v) => {
        const s = v.size || v.attributes?.size;
        return s === selectedSize && (v.stock ?? 0) > 0;
      });
      if (!currentSizeStillValid) {
        const firstInStockSize = variantsInColor.find((v) => (v.stock ?? 0) > 0);
        if (firstInStockSize) {
          const s = firstInStockSize.size || firstInStockSize.attributes?.size;
          if (s) setSelectedSize(s);
        }
      }
    }
  };

  // Handler: Selecting Size Button
  const handleSelectSize = (sizeName: string) => {
    setSelectedSize(sizeName);
    setSizeWarning(false);
  };

  const handleAddToCart = async () => {
    if (!product) return;
    if (hasColorVariants && !selectedColor) {
      setColorWarning(true);
      showToast(language === 'ne' ? 'कृपया एउटा रङ छान्नुहोस्' : 'Please select a color first', 'info');
      return;
    }
    if (hasSizeVariants && !selectedSize) {
      setSizeWarning(true);
      showToast(language === 'ne' ? 'कृपया साइज छान्नुहोस्' : 'Please select a size first', 'info');
      return;
    }
    if (isSelectedVariantOutOfStock) {
      showToast(
        language === 'ne'
          ? 'छानिएको प्रकार हाल स्टकमा छैन'
          : 'The selected variant combination is currently out of stock',
        'error'
      );
      return;
    }

    try {
      const variantToUse = selectedVariant?.id || selectedVariantId || undefined;
      const variantDesc = [selectedColor ? `Color: ${selectedColor}` : '', selectedSize ? `Size: ${selectedSize}` : ''].filter(Boolean).join(' • ');
      const toastMsg = variantDesc
        ? `Added ${buyQuantity} × ${product.name} (${variantDesc}) to basket`
        : `Added ${buyQuantity} × ${product.name} to basket`;

      await addToCart(
        product.id,
        buyQuantity,
        variantToUse,
        toastMsg
      );
    } catch {
      // Error is caught and surfaced in addToCart
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    if (hasColorVariants && !selectedColor) {
      setColorWarning(true);
      showToast(language === 'ne' ? 'कृपया एउटा रङ छान्नुहोस्' : 'Please select a color first', 'info');
      return;
    }
    if (hasSizeVariants && !selectedSize) {
      setSizeWarning(true);
      showToast(language === 'ne' ? 'कृपया साइज छान्नुहोस्' : 'Please select a size first', 'info');
      return;
    }
    if (isSelectedVariantOutOfStock) {
      showToast(
        language === 'ne'
          ? 'छानिएको प्रकार हाल स्टकमा छैन'
          : 'The selected variant combination is currently out of stock',
        'error'
      );
      return;
    }

    try {
      const variantToUse = selectedVariant?.id || selectedVariantId || undefined;
      await addToCart(product.id, buyQuantity, variantToUse, null);
      navigate('/checkout');
    } catch {
      // Error is caught and surfaced in addToCart
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast(t('pdp.linkCopied'), 'info');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    if (!user) {
      showToast(language === 'ne' ? 'समीक्षा लेख्न लगइन गर्नुहोस्' : 'Please sign in to submit a review', 'info');
      setLoginModalOpen(true);
      return;
    }
    if (!reviewComment.trim()) {
      showToast('Please write a review comment', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await submitReview({
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim()
      });
      if (res.success) {
        showToast(language === 'ne' ? 'तपाईंको समीक्षा प्रकाशित भयो!' : 'Thank you! Your review has been published.', 'success');
        setReviewTitle('');
        setReviewComment('');
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Vendor contact info for WhatsApp & Phone (strictly from real store/vendor data, no fake fallback)
  const rawVendorPhone = product?.vendor?.phone || (product as any)?.store?.phone || '';
  const vendorDisplayPhone = formatNepalPhoneDisplay(rawVendorPhone);
  const callStoreHref = getTelHref(rawVendorPhone);
  const whatsappUrl = getWhatsAppHref(
    rawVendorPhone,
    `Namaste! I am interested in purchasing "${product?.name || 'this item'}" from OyoPasal.`
  );

  // Dynamic estimated delivery date
  const deliveryEstimateDate = useMemo(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayName = tomorrow.toLocaleDateString('en-US', { weekday: 'short' });
    const monthName = tomorrow.toLocaleDateString('en-US', { month: 'short' });
    const dateNum = tomorrow.getDate();
    return `Tomorrow – ${dayName}, ${monthName} ${dateNum}`;
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div className="lg:col-span-7 flex flex-col md:flex-row gap-4">
            <div className="hidden md:flex flex-col gap-3 w-[72px]">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-[72px] h-[72px] rounded-xl bg-slate-200 dark:bg-slate-700" />
              ))}
            </div>
            <div className="flex-1 aspect-square rounded-2xl bg-slate-200 dark:bg-slate-700" />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div className="h-6 w-32 bg-slate-200 rounded-full dark:bg-slate-700" />
            <div className="h-10 w-3/4 bg-slate-200 rounded-xl dark:bg-slate-700" />
            <div className="h-12 w-1/2 bg-slate-200 rounded-xl dark:bg-slate-700" />
            <div className="h-44 w-full bg-slate-200 rounded-2xl dark:bg-slate-700" />
            <div className="h-44 w-full bg-slate-200 rounded-2xl dark:bg-slate-700" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 space-y-4">
        <ErrorAlert message={error} onRetry={loadProductAndReviews} />
        <div className="text-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2.5 rounded-full bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer hover:bg-slate-300 transition-colors dark:bg-slate-700 dark:text-slate-200"
          >
            {t('pdp.returnMarketplace')}
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">{t('pdp.notFoundTitle')}</h2>
        <p className="text-xs text-slate-500 mt-2 mb-6 dark:text-slate-400">{t('pdp.notFoundSub')}</p>
        <button
          onClick={() => navigate('/')}
          className="px-5 py-2.5 rounded-full bg-emerald-600 text-white font-bold text-xs cursor-pointer hover:bg-emerald-700 transition-colors"
        >
          {t('pdp.returnMarketplace')}
        </button>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#F8FAFC] min-h-screen dark:bg-slate-800/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-6 flex-wrap dark:text-slate-400">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-emerald-600 transition-colors cursor-pointer mr-1 dark:text-slate-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('common.back')}</span>
          </button>
          <span>/</span>
          <Link to="/" className="hover:text-emerald-600 transition-colors">
            {t('common.home')}
          </Link>
          <span>/</span>
          <Link
            to={`/category/${product.category?.slug || 'all'}`}
            className="hover:text-emerald-600 transition-colors"
          >
            {translateCategoryName(product.category?.slug || 'all', product.category?.name || 'General', language)}
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-bold truncate max-w-[200px] sm:max-w-[320px] dark:text-slate-100">
            {product.name}
          </span>
        </nav>

        {/* Two-Column Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* ====================================================================
              LEFT COLUMN (60% width on desktop: lg:col-span-7)
              Product Media Gallery & Specifications
             ==================================================================== */}
          <div className="lg:col-span-7 space-y-8">
            {/* Media Gallery Section: Photos + Hover Zoom + 360° Spin + Video */}
            <ProductZoomGallery
              productName={product.name}
              galleryList={galleryList}
              activeImage={activeImage}
              selectedImageIndex={selectedImageIndex}
              onSelectImageIndex={setSelectedImageIndex}
              frames360={frames360List}
              videoUrl={product.video_url || ''}
              wishlisted={wishlisted}
              onToggleWishlist={() => toggleWishlist(product.id)}
              onShare={handleShare}
              onOpenLightbox={() => setIsLightboxOpen(true)}
            />

            {/* Product Details Three Main Tabs: Description | Specifications | Customer Reviews */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden dark:bg-[#111827] dark:border-slate-800">
              <div className="flex flex-wrap border-b border-slate-200 px-6 pt-2 dark:border-slate-800" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'description'}
                  onClick={() => setActiveTab('description')}
                  className={`pb-3.5 pt-3 px-2 text-sm font-bold border-b-2 transition-all cursor-pointer mr-6 flex items-center gap-2 ${
                    activeTab === 'description'
                      ? 'border-[#059669] text-[#059669]'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <span>Description</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'specifications'}
                  onClick={() => setActiveTab('specifications')}
                  className={`pb-3.5 pt-3 px-2 text-sm font-bold border-b-2 transition-all cursor-pointer mr-6 flex items-center gap-2 ${
                    activeTab === 'specifications'
                      ? 'border-[#059669] text-[#059669]'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <span>Specifications</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'reviews'}
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-3.5 pt-3 px-2 text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
                    activeTab === 'reviews'
                      ? 'border-[#059669] text-[#059669]'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <span>Customer Reviews</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    {reviews.length}
                  </span>
                </button>
              </div>

              <div className="p-6">
                {activeTab === 'description' ? (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Product Overview
                    </h3>
                    {product.description ? (
                      <div className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {product.description}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        No detailed product description has been added by the seller yet.
                      </p>
                    )}
                  </div>
                ) : activeTab === 'specifications' ? (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Technical &amp; Product Specifications
                    </h3>
                    <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {[
                        {
                          label: 'Store / Merchant',
                          value: product.vendor?.name || product.store_name || '',
                          isVendorLink: true,
                        },
                        {
                          label: 'SKU',
                          value: selectedVariant?.sku || product.base_sku || '',
                        },
                        {
                          label: 'Brand',
                          value:
                            typeof product.brand === 'string'
                              ? product.brand
                              : product.brand?.name || '',
                        },
                        {
                          label: 'Category',
                          value: product.category?.name
                            ? translateCategoryName(product.category?.slug || '', product.category.name, language)
                            : '',
                        },
                        {
                          label: 'Unit / Pack',
                          value: selectedVariant?.unit || product.unit_label || product.unit || '',
                        },
                        ...(selectedVariant?.weight
                          ? [{ label: 'Weight / Volume', value: selectedVariant.weight }]
                          : []),
                        ...(product.origin ? [{ label: 'Origin', value: product.origin }] : []),
                        ...(product.specifications?.warranty
                          ? [{ label: 'Warranty', value: String(product.specifications.warranty) }]
                          : []),
                        ...(Array.isArray(product.specifications?.items)
                          ? product.specifications.items
                              .filter((row: any) => row && row.label && row.value)
                              .map((row: any) => ({
                                label: String(row.label),
                                value: String(row.value),
                              }))
                          : []),
                      ]
                        .filter((r) => Boolean(r.value))
                        .map((row, rIdx) => (
                          <div
                            key={`${row.label}-${rIdx}`}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 ${
                              rIdx % 2 === 0 ? 'bg-slate-50 dark:bg-slate-800/70' : 'bg-white dark:bg-[#111827]'
                            }`}
                          >
                            <span className="text-slate-600 dark:text-slate-300 font-medium">{row.label}</span>
                            {(row as any).isVendorLink ? (
                              <Link
                                to={`/stores/${product.vendor?.slug || product.vendor?.id || ''}`}
                                className="font-bold text-[#059669] dark:text-emerald-400 hover:underline flex items-center gap-1.5 mt-1 sm:mt-0"
                              >
                                <Store className="w-3.5 h-3.5" />
                                <span>{row.value}</span>
                              </Link>
                            ) : (
                              <span className="font-semibold text-slate-900 dark:text-slate-100 mt-1 sm:mt-0">
                                {row.value}
                              </span>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                ) : (
                  /* Reviews Tab Content */
                  <div className="space-y-8">
                    {/* Review Form */}
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 dark:bg-slate-800/70 dark:border-slate-800">
                      <div className="flex items-center gap-2 mb-3">
                        <MessageSquarePlus className="w-5 h-5 text-emerald-600" />
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                          {language === 'ne' ? 'तपाईंको समीक्षा थप्नुहोस्' : 'Write a Customer Review'}
                        </h4>
                      </div>

                      <form onSubmit={handleSubmitReview} className="space-y-3.5">
                        <div>
                          <label className="text-xs font-bold text-slate-500 block mb-1.5 dark:text-slate-400">Rating</label>
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewRating(star)}
                                className="p-1 rounded-lg bg-white border border-slate-200 cursor-pointer dark:bg-[#111827] dark:border-slate-800"
                              >
                                <Star
                                  className={`w-5 h-5 ${
                                    star <= reviewRating ? 'fill-amber-400 text-amber-700' : 'text-slate-300'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <input
                          type="text"
                          value={reviewTitle ?? ''}
                          onChange={(e) => setReviewTitle(e.target.value)}
                          placeholder={language === 'ne' ? 'शीर्षक (ऐच्छिक)' : 'Headline (optional)'}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-[#111827]"
                        />
                        <textarea
                          rows={3}
                          required
                          value={reviewComment ?? ''}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder={
                            language === 'ne'
                              ? 'गुणस्तर र ताजापन बारे लेख्नुहोस्...'
                              : 'Share feedback about freshness, quality, and packaging...'
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-[#111827]"
                        />
                        <button
                          type="submit"
                          disabled={submittingReview}
                          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer transition-colors disabled:opacity-50"
                        >
                          {submittingReview ? 'Submitting...' : language === 'ne' ? 'समीक्षा पठाउनुहोस्' : 'Submit Review'}
                        </button>
                      </form>
                    </div>

                    {/* Review List */}
                    <div className="space-y-3">
                      {reviewsError && <ErrorAlert message={reviewsError} onRetry={loadProductAndReviews} />}

                      {reviews.length === 0 ? (
                        <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center text-sm text-slate-500 dark:bg-[#111827] dark:text-slate-400 dark:border-slate-800">
                          {language === 'ne'
                            ? 'अझै कुनै समीक्षा छैन। पहिलो समीक्षा लेख्नुहोस्!'
                            : 'No written reviews yet. Be the first to review this item!'}
                        </div>
                      ) : (
                        reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="p-4 rounded-xl bg-slate-50/50 border border-slate-100 space-y-1.5 dark:bg-slate-800/70 dark:border-slate-800"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{rev.author_name}</span>
                                {rev.is_verified_purchase && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full dark:bg-emerald-950/60 dark:text-emerald-400">
                                    <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                                <Star className="w-3.5 h-3.5 fill-amber-400" />
                                <span>{rev.rating}.0</span>
                              </div>
                            </div>
                            {rev.title && <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{rev.title}</p>}
                            <p className="text-sm text-slate-600 dark:text-slate-400">{rev.comment}</p>
                            <p className="text-xs text-slate-400">{new Date(rev.created_at).toLocaleDateString()}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ====================================================================
              RIGHT COLUMN (40% width on desktop: lg:col-span-5, sticky on scroll)
              Product Summary, Purchase Actions & Logistics
             ==================================================================== */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24 h-fit">
            {/* Brand & Title Header Card */}
            <div className="space-y-3">
              {/* Verified Store & Dynamic Distance / ETA Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/stores/${product.vendor?.slug || product.vendor?.id || ''}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-[#059669] hover:border-emerald-400 transition-colors cursor-pointer group/badge dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-400"
                >
                  <Store className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
                  <span className="font-bold group-hover/badge:underline">{product.vendor?.name || 'Verified Merchant'}</span>
                  <span className="inline-flex items-center gap-0.5 text-[#059669] dark:text-emerald-400 font-semibold">
                    <Check className="w-3 h-3 stroke-[3]" /> Verified Store
                  </span>
                </Link>
                {distanceInfo.needsLocation ? (
                  <button
                    type="button"
                    onClick={() => setLocationModalOpen(true)}
                    className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums hover:underline cursor-pointer"
                  >
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{distanceInfo.distanceLabel}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-[#059669] dark:text-emerald-400 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>
                      {distanceInfo.hasStoreLocation
                        ? `${distanceInfo.distanceLabel} · ${distanceInfo.etaLabel}`
                        : distanceInfo.distanceLabel}
                    </span>
                  </span>
                )}
              </div>

              {/* Product Title */}
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug dark:text-slate-100">
                {product.name}
              </h1>

              {/* Rating & Review Counter */}
              <div className="flex items-center gap-2.5 text-xs">
                <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-0.5 rounded-full font-semibold text-[11px] tabular-nums dark:bg-amber-950/50 dark:border-amber-800/70">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  <span>{avgRating}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="text-xs text-slate-500 hover:text-[#059669] cursor-pointer underline tabular-nums dark:text-slate-400"
                >
                  {reviews.length} customer ratings
                </button>
                <span className="text-slate-300">·</span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {selectedVariant ? selectedVariant.unit : (product.unit || 'Standard')}
                </span>
              </div>

              {/* Pricing Row */}
              <div className="pt-2">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums tracking-tight dark:text-slate-100">
                    {formatPrice(currentPrice)}
                  </span>
                  {originalPrice > currentPrice && (
                    <span className="text-base text-slate-400 line-through tabular-nums font-semibold">
                      {formatPrice(originalPrice)}
                    </span>
                  )}
                  {discountPct > 0 && (
                    <span className="bg-amber-50 border border-amber-200 text-amber-700 font-semibold text-[11px] px-2.5 py-0.5 rounded-full tabular-nums dark:bg-amber-950/50 dark:border-amber-800/70">
                      -{discountPct}%
                    </span>
                  )}
                </div>

                {savingsAmount > 0 && (
                  <p className="text-xs font-semibold text-[#059669] tabular-nums mt-1">
                    You save {formatPrice(savingsAmount)}
                  </p>
                )}
              </div>
            </div>

            {/* ================================================================
                COLOR & SIZE VARIANT SELECTORS
               ================================================================ */}
            {/* 1. Choose Color Section */}
            {hasColorVariants && (
              <div className={`bg-white rounded-2xl border p-4 transition-all shadow-2xs dark:bg-[#111827] ${
                colorWarning ? 'border-amber-400 ring-2 ring-amber-400/20' : 'border-slate-200 dark:border-slate-800'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 dark:text-slate-400">
                    <span>Choose Color:</span>
                    <span className="text-slate-900 font-extrabold text-xs normal-case dark:text-slate-100">
                      {selectedColor || 'Select a color'}
                    </span>
                  </label>
                  {selectedColor && (
                    <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full dark:bg-emerald-950/60">
                      Selected
                    </span>
                  )}
                </div>

                {colorOptions.length === 1 ? (
                  <div className="flex items-center gap-2.5 text-xs font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200 w-fit dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-800">
                    <span
                      className="w-4 h-4 rounded-full border border-slate-300 shrink-0 shadow-2xs dark:border-slate-800"
                      style={getColorStyle(colorOptions[0].name, colorOptions[0].color_code)}
                    />
                    <span>{colorOptions[0].name}</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    {colorOptions.map((c) => {
                      const isSelected = selectedColor === c.name;
                      const isAvailable = c.in_stock;
                      const isLight = isLightColor(c.color_code, c.name);

                      return (
                        <button
                          key={c.name}
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => handleSelectColor(c.name)}
                          className={`group flex flex-col items-center gap-1 cursor-pointer transition-transform ${
                            !isAvailable ? 'opacity-40 cursor-not-allowed' : 'hover:scale-105 active:scale-95'
                          }`}
                        >
                          <div
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all relative shadow-xs ${
                              isSelected
                                ? 'ring-2 ring-[#059669] ring-offset-2 ring-offset-white border-2 border-emerald-600'
                                : 'border-2 border-slate-200 hover:border-slate-400 dark:border-slate-800'
                            }`}
                            style={getColorStyle(c.name, c.color_code)}
                            title={isAvailable ? c.name : `${c.name} (Out of Stock)`}
                          >
                            {isSelected && (
                              <Check className={`w-4 h-4 stroke-[3] ${isLight ? 'text-slate-900 dark:text-slate-100' : 'text-white'}`} />
                            )}
                            {!isAvailable && (
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-full h-0.5 bg-rose-500 -rotate-45" />
                              </div>
                            )}
                          </div>
                          <span className={`text-[11px] font-semibold tracking-tight ${
                            isSelected
                              ? 'text-[#059669] font-bold'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}>
                            {c.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 2. Select Size Section */}
            {hasSizeVariants && (
              <div className={`bg-white rounded-2xl border p-4 transition-all shadow-2xs dark:bg-[#111827] ${
                sizeWarning ? 'border-amber-400 ring-2 ring-amber-400/20' : 'border-slate-200 dark:border-slate-800'
              }`}>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 dark:text-slate-400">
                    <span>Select Size:</span>
                    <span className="text-slate-900 font-extrabold text-xs normal-case dark:text-slate-100">
                      {selectedSize || 'Select a size'}
                    </span>
                  </label>
                  {selectedVariant && (selectedVariant.stock ?? 0) > 0 && (selectedVariant.stock ?? 0) <= 5 && (
                    <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md dark:bg-amber-950/50">
                      Only {selectedVariant.stock} left!
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {allSizeOptions.map((sz) => {
                    const isSelected = selectedSize === sz;
                    const info = sizeAvailabilityForColor[sz];
                    const isAvailable = info?.inStock;

                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => handleSelectSize(sz)}
                        className={`min-w-[48px] h-10 px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center justify-center cursor-pointer ${
                          isSelected
                            ? 'bg-[#ECFDF5] border-[#059669] text-emerald-900 shadow-2xs ring-1 ring-emerald-500/50 dark:text-emerald-300'
                            : isAvailable
                            ? 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 dark:bg-[#111827] dark:text-slate-200 dark:border-slate-800'
                            : 'opacity-40 border-dashed border-slate-300 text-slate-400 line-through bg-slate-50 cursor-not-allowed dark:bg-slate-800/70 dark:border-slate-800'
                        }`}
                      >
                        <span>{sz}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2b. Additional Variation Attributes (Weight, Capacity, etc.) */}
            {extraAttributeAxes.map((axis) => {
              const selectedAxisVal = selectedExtraAttrs[axis.name] || '';
              return (
                <div
                  key={axis.name}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs dark:bg-[#111827] dark:border-slate-800"
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5 dark:text-slate-400">
                      <span>Select {axis.name}:</span>
                      <span className="text-slate-900 font-extrabold text-xs normal-case dark:text-slate-100">
                        {selectedAxisVal || `Choose ${axis.name}`}
                      </span>
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {axis.values.map((val) => {
                      const isSel = selectedAxisVal === val;
                      const matchingVariant = (product?.variants || []).find((v) => {
                        const vVal = getVariantExtraValue(v, axis.name);
                        if (vVal !== val) return false;
                        const cName = v.color || v.color_name || v.attributes?.color || v.attributes?.color_name || '';
                        const sName = v.size || v.attributes?.size || '';
                        if (hasColorVariants && selectedColor && cName !== selectedColor) return false;
                        if (hasSizeVariants && selectedSize && sName !== selectedSize) return false;
                        return true;
                      });
                      const isAvail = matchingVariant
                        ? (matchingVariant.stock ?? 0) > 0 && matchingVariant.in_stock !== false && matchingVariant.is_available !== false
                        : (product?.variants || []).some(
                            (v) => getVariantExtraValue(v, axis.name) === val && (v.stock ?? 0) > 0 && v.in_stock !== false
                          );
                      return (
                        <button
                          key={val}
                          type="button"
                          disabled={!isAvail}
                          onClick={() => setSelectedExtraAttrs((prev) => ({ ...prev, [axis.name]: val }))}
                          className={`min-w-[48px] h-10 px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center justify-center cursor-pointer ${
                            isSel
                              ? 'bg-[#ECFDF5] border-[#059669] text-emerald-900 shadow-2xs ring-1 ring-emerald-500/50 dark:text-emerald-300'
                              : isAvail
                              ? 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 dark:bg-[#111827] dark:text-slate-200 dark:border-slate-800'
                              : 'opacity-40 border-dashed border-slate-300 text-slate-400 line-through bg-slate-50 cursor-not-allowed dark:bg-slate-800/70 dark:border-slate-800'
                          }`}
                        >
                          <span>{val}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* 3. Generic Variant fallback for products with non-standard options */}
            {hasGenericVariants && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs dark:bg-[#111827] dark:border-slate-800">
                <label className="text-xs font-bold text-slate-500 block mb-2.5 dark:text-slate-400">
                  Select Option
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const isSelected = selectedVariant?.id === v.id;
                    const isAvail = (v.stock ?? 0) > 0 && v.in_stock !== false;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={!isAvail}
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`px-3.5 py-2 rounded-xl border text-left cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#ECFDF5] border-[#059669] text-emerald-900 shadow-2xs dark:text-emerald-300'
                            : isAvail
                            ? 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#111827] dark:text-slate-200 dark:border-slate-800'
                            : 'opacity-40 border-dashed border-slate-300 line-through cursor-not-allowed dark:border-slate-800'
                        }`}
                      >
                        <p className="text-xs font-bold">{v.name}</p>
                        <p className="text-xs font-extrabold text-slate-900 tabular-nums mt-0.5 dark:text-slate-100">
                          {formatPrice(v.price)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ================================================================
                PURCHASE ACTION CARD
                Rounded-2xl white card with 2px emerald top accent border
               ================================================================ */}
            <div className="relative rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs overflow-hidden before:absolute before:top-0 before:left-0 before:right-0 before:h-[3px] before:bg-[#059669] dark:bg-[#111827] dark:border-slate-800">
              {/* Quantity Row */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                  Quantity
                </span>

                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-800/70 dark:border-slate-800">
                    <button
                      type="button"
                      disabled={buyQuantity <= 1 || isSelectedVariantOutOfStock}
                      onClick={() => setBuyQuantity((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer transition-colors dark:hover:bg-slate-800 dark:text-slate-400"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center font-extrabold text-sm tabular-nums text-slate-900 dark:text-slate-100">
                      {buyQuantity}
                    </span>
                    <button
                      type="button"
                      disabled={
                        isSelectedVariantOutOfStock ||
                        (typeof selectedVariant?.stock === 'number' && selectedVariant.stock > 0
                          ? buyQuantity >= selectedVariant.stock
                          : typeof product.stock === 'number' && product.stock > 0
                          ? buyQuantity >= product.stock
                          : false)
                      }
                      onClick={() => setBuyQuantity((q) => q + 1)}
                      className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer transition-colors dark:hover:bg-slate-800 dark:text-slate-400"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Stock Status Indicator */}
                  {(() => {
                    const remainingStock =
                      typeof selectedVariant?.stock === 'number'
                        ? selectedVariant.stock
                        : typeof product.stock === 'number'
                        ? product.stock
                        : 0;
                    if (isSelectedVariantOutOfStock || remainingStock <= 0) {
                      return (
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                          <span className="text-rose-600">{t('common.outOfStock')}</span>
                        </div>
                      );
                    }
                    if (remainingStock <= 5) {
                      return (
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                          <span className="text-amber-700">
                            {t('common.inStock')} · {t('common.onlyLeft', { count: remainingStock })}
                          </span>
                        </div>
                      );
                    }
                    return (
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <span className="w-2 h-2 rounded-full bg-[#059669] animate-pulse" />
                        <span className="text-[#059669]">
                          {t('common.inStock')} ({remainingStock} available)
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Primary CTA Row (2-column grid) */}
              <div className="grid grid-cols-2 gap-3 pt-4">
                {/* Outlined Emerald Button: Add to Cart */}
                <motion.button
                  whileHover={!isSelectedVariantOutOfStock ? { scale: 1.02 } : undefined}
                  whileTap={!isSelectedVariantOutOfStock ? { scale: 0.98 } : undefined}
                  type="button"
                  disabled={isSelectedVariantOutOfStock}
                  onClick={handleAddToCart}
                  style={{ borderWidth: '1.5px', borderStyle: 'solid', borderColor: isSelectedVariantOutOfStock ? '#CBD5E1' : '#059669' }}
                  className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors shadow-2xs ${
                    isSelectedVariantOutOfStock
                      ? 'opacity-40 cursor-not-allowed text-slate-400 bg-slate-50 dark:bg-slate-800/70'
                      : 'text-[#059669] bg-white hover:bg-emerald-50 cursor-pointer dark:bg-[#111827] dark:hover:bg-emerald-950/50'
                  }`}
                >
                  <ShoppingCart className={`w-4 h-4 ${isSelectedVariantOutOfStock ? 'text-slate-400' : 'text-[#059669]'}`} />
                  <span>{isSelectedVariantOutOfStock ? 'Unavailable' : 'Add to Cart'}</span>
                </motion.button>

                {/* Solid Emerald Button: Buy Now */}
                <motion.button
                  whileHover={!isSelectedVariantOutOfStock ? { scale: 1.02 } : undefined}
                  whileTap={!isSelectedVariantOutOfStock ? { scale: 0.98 } : undefined}
                  type="button"
                  disabled={isSelectedVariantOutOfStock}
                  onClick={handleBuyNow}
                  className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-emerald-950/20 ${
                    isSelectedVariantOutOfStock
                      ? 'opacity-40 cursor-not-allowed bg-slate-300 text-slate-500 dark:text-slate-400'
                      : 'bg-[#059669] hover:bg-emerald-700 text-white cursor-pointer'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 text-white" />
                  <span>{isSelectedVariantOutOfStock ? 'Unavailable' : 'Buy Now'}</span>
                </motion.button>
              </div>

              {/* Direct Order & Store Contact Actions (only when store has a real phone on file) */}
              {(whatsappUrl || callStoreHref) && (
                <>
                  <div className="relative flex items-center justify-center my-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                    </div>
                    <span className="relative bg-white px-3 text-[11px] font-semibold text-slate-400 dark:bg-[#111827]">
                      Or order directly
                    </span>
                  </div>

                  {/* WhatsApp & Call Direct Action Buttons */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={vendorDisplayPhone ? `WhatsApp ${vendorDisplayPhone}` : 'Chat on WhatsApp'}
                        className="py-2.5 px-3 rounded-xl border border-emerald-300 bg-emerald-50/60 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer dark:bg-emerald-950/60 dark:text-emerald-300"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    {callStoreHref && (
                      <a
                        href={callStoreHref}
                        title={vendorDisplayPhone || 'Call Store'}
                        className="py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer dark:bg-slate-800/70 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-800"
                      >
                        <Phone className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                        <span>{vendorDisplayPhone ? `Call ${vendorDisplayPhone}` : 'Call Store'}</span>
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* ================================================================
                DELIVERY & SERVICE CARD
                Rounded-2xl white card with 2x2 Info Tile Grid
               ================================================================ */}
            <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              {/* Header Row */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  Delivery & service
                </h3>
                <span className="text-xs font-bold text-[#059669] dark:text-emerald-400 hover:underline cursor-pointer">
                  Shipping policy
                </span>
              </div>

              {/* 2x2 Info Tile Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* Tile 1: ESTIMATED DELIVERY */}
                <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300 mb-1">
                    <Truck className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
                    <span className="text-[10px] font-extrabold">Estimated Delivery</span>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#059669] dark:text-emerald-400 tabular-nums">
                      {distanceInfo.hasCustomerLocation && distanceInfo.hasStoreLocation
                        ? distanceInfo.etaLabel
                        : distanceInfo.needsLocation
                        ? 'Set location for ETA'
                        : distanceInfo.distanceLabel}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {distanceInfo.hasCustomerLocation && distanceInfo.hasStoreLocation
                        ? `${distanceInfo.distanceLabel} away (${deliveryEstimateDate})`
                        : distanceInfo.needsLocation
                        ? 'Tap location pill to calculate'
                        : 'Distance unavailable'}
                    </p>
                  </div>
                </div>

                {/* Tile 2: PAYMENT */}
                <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300 mb-1">
                    <Wallet className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
                    <span className="text-[10px] font-extrabold">Payment</span>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#059669] dark:text-emerald-400">
                      Cash • eSewa • Khalti
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Paid to the seller
                    </p>
                  </div>
                </div>

                {/* Tile 3: RETURNS */}
                <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300 mb-1">
                    <RotateCcw className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
                    <span className="text-[10px] font-extrabold">Returns</span>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#059669] dark:text-emerald-400">
                      Within 7 days
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Returns policy
                    </p>
                  </div>
                </div>

                {/* Tile 4: DELIVERY CHARGE */}
                <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300 mb-1">
                    <Tag className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
                    <span className="text-[10px] font-extrabold">Delivery Charge</span>
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#059669] dark:text-emerald-400">
                      Rs 150 • free over Rs 5,000
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      OyoPasal standard delivery
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Footer Note */}
              <p className="text-[11px] text-slate-400 dark:text-slate-400 pt-1 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                Outside the Valley: 3–5 days to major cities, 5–10 days elsewhere in Nepal.
              </p>
            </div>

            {/* Multi-Store Comparison & Vendor Information */}
            <StoreComparisonPanel
              offers={storeOffers}
              formatPrice={formatPrice}
              onAddOfferToCart={(offer) =>
                addToCart(offer.product_id, 1, offer.default_variant_id || undefined)
              }
            />
          </div>
        </div>

        {/* 1. Frequently Bought Together Bundle */}
        {frequentlyBoughtList.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display tracking-tight dark:text-slate-100">
                  Frequently Bought Together
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 dark:text-slate-400">
                  Combine matching essentials from neighbourhood stores into your basket
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">Bundle Total</span>
                  <span className="text-base font-extrabold text-[#059669] dark:text-emerald-400 tabular-nums">
                    {formatPrice(
                      (bundleChecked[product.id] ? currentPrice : 0) +
                        frequentlyBoughtList.reduce(
                          (acc, p) => acc + (bundleChecked[p.id] ? Number(p.discounted_price || p.price || 0) : 0),
                          0
                        )
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={addingBundle}
                  onClick={handleAddBundleToCart}
                  className="px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {addingBundle ? 'Adding...' : 'Add Bundle to Cart'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[product, ...frequentlyBoughtList].map((item, idx) => {
                const isMain = idx === 0;
                const priceVal = isMain ? currentPrice : Number(item.discounted_price || item.price || 0);
                const imgSrc = resolveOptionalMediaUrl(item.image_url);
                return (
                  <label
                    key={item.id}
                    className={`p-3.5 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                      bundleChecked[item.id]
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700'
                        : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(bundleChecked[item.id])}
                      onChange={(e) =>
                        setBundleChecked((prev) => ({ ...prev, [item.id]: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#059669] rounded cursor-pointer shrink-0"
                    />
                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center p-1">
                      {imgSrc ? (
                        <img src={imgSrc} alt={item.name} className="w-full h-full object-contain" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-[#059669]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                        {isMain ? 'This Item' : 'Pair With'}
                      </span>
                      <span className="block text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {item.name}
                      </span>
                      <span className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 tabular-nums mt-0.5">
                        {formatPrice(priceVal)}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. More Products from Same Store */}
        {sameStoreList.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800" data-testid="same-store-products-section">
            <div className="flex items-center justify-between mb-5 gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display tracking-tight dark:text-slate-100">
                  More Products from Same Store
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 dark:text-slate-400">
                  Explore other items stocked by {product.vendor?.name || product.store_name || 'this store'}
                </p>
              </div>
              {product.vendor?.slug && (
                <Link
                  to={`/stores/${product.vendor.slug}`}
                  className="text-xs sm:text-sm font-semibold text-[#059669] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  <span>Visit Store</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {sameStoreList.map((p) => (
                <ProductCard key={`store-${p.id}`} product={p} />
              ))}
            </div>
          </div>
        )}

        {/* 3. Similar Items Section (Single Horizontal Carousel Row with Left/Right Arrows) */}
        {similarItemsList.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800" data-testid="similar-items-section">
            <div className="flex items-center justify-between mb-5 gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display tracking-tight dark:text-slate-100">
                  Similar Items
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 dark:text-slate-400">
                  Customers who viewed this item also explored these products
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => similarScrollRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
                  aria-label="Scroll similar items left"
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-[#059669] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => similarScrollRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
                  aria-label="Scroll similar items right"
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-[#059669] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div
              ref={similarScrollRef}
              className="flex items-stretch gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-2"
            >
              {similarItemsList.map((p) => (
                <div key={`sim-${p.id}`} className="w-[175px] sm:w-[215px] lg:w-[235px] shrink-0 snap-start flex flex-col h-auto">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. You might also like Section (2-Row Layout) */}
        {youMightLikeList.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800" data-testid="you-might-like-section">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display tracking-tight dark:text-slate-100">
                  You might also like
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 dark:text-slate-400">
                  Popular neighbourhood picks tailored for your basket
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {youMightLikeList.map((p) => (
                <ProductCard key={`like-${p.id}`} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal for Fullscreen Image Preview */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Prev Image */}
            {galleryList.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setSelectedImageIndex((idx) => (idx === 0 ? galleryList.length - 1 : idx - 1))
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Main Lightbox Image */}
            <div className="max-w-4xl max-h-[85vh] flex items-center justify-center">
              <img
                src={activeImage}
                alt={product.name}
                referrerPolicy="no-referrer"
                onError={handleMediaImageError}
                className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
              />
            </div>

            {/* Next Image */}
            {galleryList.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setSelectedImageIndex((idx) => (idx === galleryList.length - 1 ? 0 : idx + 1))
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {/* Bottom Caption */}
            <div className="absolute bottom-5 text-center text-xs text-white/70">
              {product.name} ({selectedImageIndex + 1} of {galleryList.length})
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
