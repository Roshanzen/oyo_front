import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCheckout, useLanguage } from '../../hooks';
import { useApp } from '../../context';
import { isEdibleCategoryDescriptor, resolveOptionalMediaUrl } from '../../utils';
import {
  ShieldCheck,
  Clock,
  CalendarDays,
  MapPin,
  CreditCard,
  Banknote,
  Store,
  Tag,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Plus,
  Lock,
  CheckCircle2,
  RefreshCw,
  Phone,
  Package,
  ExternalLink,
  XCircle,
  Trash2,
  ShoppingBag,
  Loader2,
} from 'lucide-react';

const SCHEDULED_TIME_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { t, formatPrice, language } = useLanguage();
  const { getDistanceToVendor } = useApp();
  const {
    cart,
    user,
    currentAddress,
    deliveryPhone,
    setDeliveryPhone,
    alternatePhone,
    setAlternatePhone,
    deliveryOption,
    setDeliveryOption,
    scheduledDate,
    setScheduledDate,
    scheduledTimeSlot,
    setScheduledTimeSlot,
    maxDistanceKm,
    maxAllowedExpressKm,
    isOutsideExpressZone,
    paymentMethod,
    setPaymentMethod,
    orderNotes,
    setOrderNotes,
    couponCode,
    setCouponCode,
    couponError,
    activeCoupons,
    submittingOrder,
    verifyingPayment,
    cancellingPayment,
    validationError,
    paymentChallenge,
    handleApplyCoupon,
    removeCoupon,
    removeCartItem,
    handlePlaceOrder,
    handleVerifyGateway,
    handleCancelGateway,
    setLoginModalOpen,
    setLocationModalOpen,
  } = useCheckout();
  const [removingItemId, setRemovingItemId] = React.useState<string | null>(null);

  const handleRemoveCheckoutItem = async (itemId: string) => {
    setRemovingItemId(itemId);
    try {
      await removeCartItem(itemId);
    } finally {
      setRemovingItemId((prev) => (prev === itemId ? null : prev));
    }
  };
  const hasPerishableItems = Boolean(
    cart?.items?.some(
      (it) =>
        Boolean(it.product?.is_edible) ||
        isEdibleCategoryDescriptor(
          it.product?.category as any,
          it.product?.category_slug,
          it.product?.category?.name
        )
    )
  );

  if (paymentChallenge) {
    const hasEsewaForm = Boolean(
      paymentChallenge.actionUrl &&
      paymentChallenge.fields &&
      Object.keys(paymentChallenge.fields).length > 0
    );
    const hasKhaltiUrl = Boolean(paymentChallenge.paymentUrl);

    const submitEsewaForm = () => {
      if (!paymentChallenge.actionUrl || !paymentChallenge.fields) return;
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = paymentChallenge.actionUrl;
      Object.entries(paymentChallenge.fields).forEach(([key, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = String(value ?? '');
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
      document.body.removeChild(form);
    };

    return (
      <div className="min-h-screen w-full bg-[#F8FAFC] py-12 px-4 dark:bg-[#0B1120]">
        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-md space-y-5 dark:bg-[#111827] dark:border-slate-800">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto dark:bg-emerald-950/60 dark:text-emerald-400">
            <Lock className="w-7 h-7" />
          </div>
          <div className="text-center space-y-1">
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              {paymentChallenge.method} · HMAC-SHA256 / v2 Gateway
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 font-display dark:text-slate-100">
              {language === 'ne' ? 'भुक्तानी प्रमाणीकरण पूरा गर्नुहोस्' : 'Authorize & Complete Payment'}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Order <strong>{paymentChallenge.orderNumber}</strong>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-sm dark:bg-slate-800/70 dark:border-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Payable Amount</span>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-lg">
                {formatPrice(paymentChallenge.amount)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Transaction Reference</span>
              <span className="tabular-nums text-slate-700 truncate max-w-[220px] dark:text-slate-200">
                {paymentChallenge.transactionUuid}
              </span>
            </div>
            {paymentChallenge.productCode && (
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Merchant Code</span>
                <span className="tabular-nums text-slate-700 dark:text-slate-200">{paymentChallenge.productCode}</span>
              </div>
            )}
            {paymentChallenge.pidx && (
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Khalti PIDX</span>
                <span className="tabular-nums text-slate-700 truncate max-w-[220px] dark:text-slate-200">
                  {paymentChallenge.pidx}
                </span>
              </div>
            )}
          </div>

          {paymentChallenge.gatewayError && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2.5 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{paymentChallenge.gatewayError}</span>
            </div>
          )}

          {hasEsewaForm && (
            <button
              type="button"
              onClick={submitEsewaForm}
              className="w-full py-3.5 px-4 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <ExternalLink className="w-5 h-5" />
              <span>{language === 'ne' ? 'eSewa मा भुक्तानी गर्नुहोस्' : 'Pay via eSewa Gateway'}</span>
            </button>
          )}

          {hasKhaltiUrl && (
            <button
              type="button"
              onClick={() => {
                if (paymentChallenge.paymentUrl) {
                  window.location.href = paymentChallenge.paymentUrl;
                }
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <ExternalLink className="w-5 h-5" />
              <span>{language === 'ne' ? 'Khalti मा भुक्तानी गर्नुहोस्' : 'Pay via Khalti Gateway'}</span>
            </button>
          )}

          <button
            type="button"
            disabled={verifyingPayment || cancellingPayment}
            onClick={handleVerifyGateway}
            className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {verifyingPayment ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>
              {verifyingPayment
                ? 'Verifying Signature...'
                : `Verify ${paymentChallenge.method} Payment Status`}
            </span>
          </button>

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="button"
              disabled={cancellingPayment}
              onClick={handleCancelGateway}
              className="flex-1 py-2.5 px-3 rounded-xl border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center justify-center gap-1.5 cursor-pointer dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <XCircle className="w-4 h-4" />
              <span>{cancellingPayment ? 'Cancelling...' : 'Cancel & Release Stock'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/orders/${paymentChallenge.orderId}`)}
              className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 border border-slate-200 cursor-pointer dark:text-slate-300 dark:border-slate-700 dark:hover:text-white"
            >
              {language === 'ne' ? 'अर्डर ट्र्याक पृष्ठमा जानुहोस्' : 'View Order Status'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-[65vh] w-full bg-[#F8FAFC] dark:bg-[#0B1120] py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#059669] dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">{t('checkout.emptyTitle')}</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 mb-6 dark:text-slate-400">{t('checkout.emptySub')}</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
          >
            <span>{language === 'ne' ? 'किनमेल जारी राख्नुहोस्' : 'Continue Shopping'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const onCouponFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleApplyCoupon();
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] py-8 pb-24 dark:bg-slate-800/70">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:border-emerald-300 cursor-pointer dark:bg-[#111827] dark:text-slate-400 dark:border-slate-800"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {t('checkout.title')}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{t('checkout.subtitle')}</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-[#059669] bg-emerald-50 px-3 py-1.5 rounded-full font-semibold border border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800/70">
            <ShieldCheck className="w-4 h-4 text-[#059669]" />
            <span>{t('checkout.secureBadge')}</span>
          </div>
        </div>

        {!user && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 dark:bg-amber-950/50 dark:border-amber-800/70">
            <span className="text-sm font-semibold text-amber-900 dark:text-amber-300">
              {language === 'ne' ? 'अर्डर पूरा गर्न ग्राहक खातामा लगइन गर्नुहोस्।' : 'Sign in to your customer account to save your delivery address and place this order.'}
            </span>
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-sm cursor-pointer shrink-0"
            >
              {t('header.signIn')}
            </button>
          </div>
        )}

        {validationError && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-center gap-2 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1 */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-4 dark:bg-[#111827] dark:border-slate-800">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#059669] text-white font-extrabold text-xs flex items-center justify-center tabular-nums">1</span>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight dark:text-slate-100">{t('checkout.step1Title')}</h2>
                </div>
                <button
                  onClick={() => setLocationModalOpen(true)}
                  className="text-sm font-bold text-emerald-700 cursor-pointer dark:text-emerald-400"
                >
                  {t('checkout.changeAddAddress')}
                </button>
              </div>

              {currentAddress ? (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3 dark:bg-slate-800/70 dark:border-slate-800">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-base text-slate-900 dark:text-slate-100">{currentAddress.title}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        ({currentAddress.recipient_name}{deliveryPhone ? ` · ${deliveryPhone}` : currentAddress.phone ? ` · ${currentAddress.phone}` : ''})
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1 dark:text-slate-400">
                      {currentAddress.street}, {currentAddress.area}, {currentAddress.city}
                    </p>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setLocationModalOpen(true)}
                  className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-300 text-slate-600 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer dark:text-slate-400 dark:border-slate-800"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t('checkout.selectAddress')}</span>
                </button>
              )}

              {/* Mandatory Delivery Mobile Phone Input (required for Email / Google Sign-In orders) */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-delivery-phone" className="block text-xs font-bold text-slate-700 mb-1.5 dark:text-slate-200">
                    Delivery Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                    <input
                      id="checkout-delivery-phone"
                      type="tel"
                      required
                      value={deliveryPhone ?? ''}
                      onChange={(e) => setDeliveryPhone(e.target.value)}
                      placeholder="e.g. 9801234567"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#059669] dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:focus:bg-slate-900"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
                    Required for doorstep coordination (98XXXXXXXX / 97XXXXXXXX).
                  </p>
                </div>

                <div>
                  <label htmlFor="checkout-alternate-phone" className="block text-xs font-bold text-slate-700 mb-1.5 dark:text-slate-200">
                    Alternate Contact No. (Optional)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                    <input
                      id="checkout-alternate-phone"
                      type="tel"
                      value={alternatePhone ?? ''}
                      onChange={(e) => setAlternatePhone(e.target.value)}
                      placeholder="e.g. 9841234567"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#059669] dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:focus:bg-slate-900"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
                    Backup number in case primary number is unreachable.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs space-y-2.5 dark:bg-[#111827] dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-[#059669] text-white font-bold text-[11px] flex items-center justify-center tabular-nums shrink-0">
                    2
                  </span>
                  <h2 className="text-sm font-semibold text-slate-900 tracking-tight dark:text-slate-100">
                    {t('checkout.step2Title')}
                  </h2>
                  {hasPerishableItems && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-[10px] font-semibold dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-300">
                      Fresh Express Recommended
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDeliveryOption(
                      deliveryOption === 'SCHEDULED_DELIVERY'
                        ? (isOutsideExpressZone ? 'STANDARD_OFFICE' : 'EXPRESS_12_MINS')
                        : 'SCHEDULED_DELIVERY'
                    )
                  }
                  className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                    deliveryOption === 'SCHEDULED_DELIVERY'
                      ? 'text-emerald-700 dark:text-emerald-300 underline'
                      : 'text-[#059669] dark:text-emerald-400 hover:underline'
                  }`}
                >
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span>Schedule Delivery</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isOutsideExpressZone}
                  onClick={() => !isOutsideExpressZone && setDeliveryOption('EXPRESS_12_MINS')}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                    isOutsideExpressZone
                      ? 'opacity-70 cursor-not-allowed bg-slate-100 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                      : deliveryOption === 'EXPRESS_12_MINS'
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 cursor-pointer'
                        : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isOutsideExpressZone
                        ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                        : deliveryOption === 'EXPRESS_12_MINS'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold leading-tight text-slate-900 dark:text-white">
                        {t('checkout.instantTitle')}
                      </span>
                      {!isOutsideExpressZone && (
                        <span className="px-1.5 py-0.5 text-[9px] font-bold tracking-wide bg-emerald-600 text-white rounded leading-none">
                          {t('checkout.fastestBadge')}
                        </span>
                      )}
                    </div>
                    {isOutsideExpressZone ? (
                      <p className="text-[11px] leading-snug text-amber-700 dark:text-amber-300 font-medium mt-0.5 truncate">
                        Unavailable ({maxDistanceKm.toFixed(1)} km &gt; {maxAllowedExpressKm} km)
                      </p>
                    ) : (
                      <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {t('checkout.instantSub')}
                      </p>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryOption('STANDARD_OFFICE')}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                    deliveryOption === 'STANDARD_OFFICE'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500'
                      : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      deliveryOption === 'STANDARD_OFFICE'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold leading-tight text-slate-900 dark:text-white truncate">
                      Standard Delivery (Office Time)
                    </span>
                    <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      Delivered between 10 AM – 5 PM today.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryOption('MORNING_SLOT')}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                    deliveryOption === 'MORNING_SLOT'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500'
                      : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      deliveryOption === 'MORNING_SLOT'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold leading-tight text-slate-900 dark:text-white truncate">
                      Morning Slot (7 AM – 9 AM)
                    </span>
                    <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      Early morning doorstep delivery slot.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryOption('SCHEDULED_TODAY')}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                    deliveryOption === 'SCHEDULED_TODAY'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500'
                      : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      deliveryOption === 'SCHEDULED_TODAY'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold leading-tight text-slate-900 dark:text-white truncate">
                      {t('checkout.eveningTitle')}
                    </span>
                    <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {t('checkout.eveningSub')}
                    </p>
                  </div>
                </button>
              </div>

              {deliveryOption === 'SCHEDULED_DELIVERY' && (
                <div
                  role="region"
                  aria-label="Scheduled Delivery"
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <div>
                    <label htmlFor="checkout-scheduled-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Delivery Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="checkout-scheduled-date"
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#059669]"
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-scheduled-slot" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                      Delivery Time Slot <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="checkout-scheduled-slot"
                      value={scheduledTimeSlot}
                      onChange={(e) => setScheduledTimeSlot(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#059669]"
                    >
                      {SCHEDULED_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-4 dark:bg-[#111827] dark:border-slate-800">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="w-7 h-7 rounded-full bg-[#059669] text-white font-extrabold text-xs flex items-center justify-center tabular-nums">3</span>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight dark:text-slate-100">
                  {t('checkout.step3Title', { count: cart.item_count })}
                </h2>
              </div>
              <div className="space-y-4">
                {(cart.vendor_groups || [])
                  .filter((group) => Array.isArray(group.items) && group.items.length > 0)
                  .map((group, idx) => {
                  const firstProduct = group.items?.[0]?.product;
                  const groupDist = getDistanceToVendor(
                    firstProduct || (group.vendor ? { id: group.vendor.id, vendor: group.vendor } : '')
                  );
                  return (
                  <div key={group?.vendor?.id || (group as any)?.vendor_id || idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 dark:bg-slate-800/70 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-200 text-sm font-bold text-slate-800 dark:text-slate-200 dark:border-slate-800">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Store className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="truncate">{group?.vendor?.name || (group as any)?.vendor_name || 'Local Store'}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-[#059669] dark:text-emerald-400 tabular-nums">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {groupDist.needsLocation ? (
                            <button
                              type="button"
                              onClick={() => setLocationModalOpen(true)}
                              className="hover:underline cursor-pointer"
                            >
                              {groupDist.distanceLabel}
                            </button>
                          ) : (
                            <span>
                              {groupDist.hasStoreLocation
                                ? `${groupDist.distanceLabel} · ${groupDist.etaLabel}`
                                : groupDist.distanceLabel}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-slate-500 font-semibold text-xs dark:text-slate-400 shrink-0">
                        {(group?.delivery_fee ?? 0) === 0 ? t('common.freeDelivery') : t('cart.deliveryLabel', { amount: formatPrice(group?.delivery_fee ?? 0) })}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {(group.items || []).map((item) => {
                        const thumbUrl = resolveOptionalMediaUrl(
                          item.product?.image_url || (item as any)?.image_url
                        );
                        return (
                          <div key={item.id} className="flex items-center justify-between gap-3 text-sm py-1.5">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 flex items-center justify-center p-1">
                                {thumbUrl ? (
                                  <img
                                    src={thumbUrl}
                                    alt={item.product?.name || 'Ordered product'}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-contain"
                                  />
                                ) : (
                                  <Package className="w-4 h-4 text-slate-400" />
                                )}
                              </div>
                              <div className="flex flex-col min-w-0 pr-2">
                                <span className="text-slate-800 truncate font-semibold dark:text-slate-200">
                                  {item.quantity}x {item.product?.name || (item as any)?.product_name || 'Product'} ({item.product?.unit || 'piece'})
                                </span>
                                {(item.color || item.size || item.variant_name) && (
                                  <span className="text-xs text-slate-500 font-medium dark:text-slate-400">
                                    {[
                                      item.color ? `Color: ${item.color}` : '',
                                      item.size ? `Size: ${item.size}` : '',
                                      !item.color && !item.size && item.variant_name && item.variant_name !== 'Standard' ? item.variant_name : ''
                                    ].filter(Boolean).join(' • ')}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-extrabold text-slate-900 tabular-nums dark:text-slate-100">
                                {formatPrice(item.total_price)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveCheckoutItem(item.id)}
                                disabled={removingItemId === item.id}
                                aria-label="Remove item"
                                title="Remove item"
                                className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 p-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                              >
                                {removingItemId === item.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-rose-600 dark:text-rose-400" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-4 dark:bg-[#111827] dark:border-slate-800">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="w-7 h-7 rounded-full bg-[#059669] text-white font-extrabold text-xs flex items-center justify-center tabular-nums">4</span>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight dark:text-slate-100">{t('checkout.step4Title')}</h2>
              </div>

              <div className="space-y-3.5">
                {/* Active Default: Cash on Delivery (COD) */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                  aria-pressed={paymentMethod === 'CASH_ON_DELIVERY'}
                  className="w-full p-4 rounded-2xl border border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/50 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-sm font-bold text-slate-900 dark:text-white block">
                        Cash on Delivery (COD)
                      </span>
                      <span className="text-xs text-slate-600 dark:text-slate-300 block">
                        Pay with cash when your order arrives at your doorstep.
                      </span>
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-[#059669] dark:text-emerald-400 shrink-0" />
                </button>

                {/* Disabled Online Payment Options (Coming Soon) */}
                <div className="pt-1 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                      <span>Online Payment (eSewa / Khalti / Fonepay)</span>
                    </span>
                    <span className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                      Coming Soon
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-left flex items-center justify-between gap-2 cursor-not-allowed opacity-65"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#60BB46] text-white flex items-center justify-center shrink-0 font-extrabold text-xs">
                          eS
                        </div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">eSewa</span>
                      </div>
                      <span className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0">
                        Coming Soon
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-left flex items-center justify-between gap-2 cursor-not-allowed opacity-65"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#5C2D91] text-white flex items-center justify-center shrink-0 font-extrabold text-xs">
                          Kh
                        </div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">Khalti</span>
                      </div>
                      <span className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0">
                        Coming Soon
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-left flex items-center justify-between gap-2 cursor-not-allowed opacity-65"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#E11D48] text-white flex items-center justify-center shrink-0 font-extrabold text-xs">
                          Fp
                        </div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">Fonepay</span>
                      </div>
                      <span className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0">
                        Coming Soon
                      </span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Digital wallet &amp; QR payments (eSewa, Khalti, Fonepay) will be available soon.
                  </p>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                {hasPerishableItems && (
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-xs font-semibold text-emerald-800 dark:text-emerald-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(orderNotes || '').includes('Leave at Door / Call on Arrival')}
                      onChange={(e) => {
                        const marker = 'Leave at Door / Call on Arrival';
                        if (e.target.checked) {
                          setOrderNotes(orderNotes ? `${orderNotes} · ${marker}` : marker);
                        } else {
                          setOrderNotes((orderNotes || '').replace(marker, '').replace(/^\s*·\s*|\s*·\s*$/g, '').trim());
                        }
                      }}
                      className="w-3.5 h-3.5 accent-[#059669] rounded"
                    />
                    <span>Leave at Door / Call on Arrival (Perishable safeguard)</span>
                  </label>
                )}
                <label className="text-sm font-semibold text-slate-600 block mb-1.5 dark:text-slate-400">{t('checkout.notesLabel')}</label>
                <input
                  type="text"
                  value={orderNotes ?? ''}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder={t('checkout.notesPlaceholder')}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:border-emerald-500 focus:outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-slate-800/70"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-3 dark:bg-[#111827] dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                <Tag className="w-4 h-4 text-emerald-600" />
                <span>{t('checkout.couponTitle')}</span>
              </div>

              {cart.coupon ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-100 text-sm text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <div>
                    <span className="font-bold">{cart.coupon.code}</span>
                    <p className="text-xs text-emerald-800 dark:text-emerald-300">{cart.coupon.description}</p>
                  </div>
                  <button onClick={removeCoupon} className="font-bold text-rose-600 text-sm cursor-pointer">
                    {t('common.remove')}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <form onSubmit={onCouponFormSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode ?? ''}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder={language === 'ne' ? 'कुपन कोड राख्नुहोस्' : 'Enter coupon code'}
                      className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-slate-800/70"
                    />
                    <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#059669] hover:bg-[#059669] hover:text-white font-bold text-xs transition-colors cursor-pointer dark:bg-emerald-950/60 dark:border-emerald-800/70">
                      {t('common.apply')}
                    </button>
                  </form>
                  {Array.isArray(activeCoupons) && activeCoupons.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {activeCoupons.map((cp) => (
                        <button
                          key={cp.id}
                          type="button"
                          onClick={() => handleApplyCoupon(cp.code)}
                          className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 cursor-pointer dark:bg-emerald-950/60 dark:border-emerald-800/70 dark:text-emerald-400"
                          title={cp.description}
                        >
                          {cp.code} · {cp.discount_type === 'percentage' ? `${cp.discount_value}%` : formatPrice(cp.discount_value)} OFF
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {couponError && <p className="text-xs text-rose-600 font-semibold">{couponError}</p>}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-3 text-sm dark:bg-[#111827] dark:border-slate-800">
              <h3 className="font-extrabold text-base text-slate-900 tracking-tight pb-2 border-b border-slate-100 dark:text-slate-100 dark:border-slate-800">
                {t('checkout.paymentSummary')}
              </h3>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>{t('checkout.itemsSubtotal')}</span>
                <span className="tabular-nums font-semibold text-slate-800 dark:text-slate-200">{formatPrice(cart.subtotal)}</span>
              </div>
              {cart.coupon && (
                <div className="flex justify-between text-emerald-700 font-bold dark:text-emerald-400">
                  <span>{t('checkout.couponSavings', { code: cart.coupon.code })}</span>
                  <span className="tabular-nums">- {formatPrice(cart.coupon.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>{t('checkout.deliveryFee')}</span>
                <span className="tabular-nums font-semibold">
                  <span className="text-[#16A34A] font-bold">{t('common.free')}</span>
                </span>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline text-base font-extrabold text-slate-900 dark:text-slate-100 dark:border-slate-800">
                <span>{t('checkout.totalAmount')}</span>
                <span className="text-2xl text-emerald-700 tabular-nums font-extrabold dark:text-emerald-400">
                  {formatPrice(Math.max(0, Number(cart.subtotal || 0) - Number(cart.coupon?.discount_amount || 0)))}
                </span>
              </div>

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={submittingOrder}
                className="w-full mt-4 py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base shadow-md flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <span>
                  {submittingOrder
                    ? t('checkout.verifying')
                    : t('checkout.confirmOrder', {
                        amount: formatPrice(Math.max(0, Number(cart.subtotal || 0) - Number(cart.coupon?.discount_amount || 0))),
                      })}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <div className="pt-2 text-xs text-slate-400 text-center flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{t('checkout.encryptedNote')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
