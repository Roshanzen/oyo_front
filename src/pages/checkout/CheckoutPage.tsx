import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCheckout, useLanguage } from '../../hooks';
import {
  ShieldCheck,
  Clock,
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
} from 'lucide-react';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { t, formatPrice, language } = useLanguage();
  const {
    cart,
    user,
    currentAddress,
    deliveryPhone,
    setDeliveryPhone,
    deliveryOption,
    setDeliveryOption,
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
    validationError,
    paymentChallenge,
    handleApplyCoupon,
    removeCoupon,
    handlePlaceOrder,
    handleVerifyGateway,
    setLoginModalOpen,
    setLocationModalOpen,
  } = useCheckout();

  if (paymentChallenge) {

    return (
      <div className="min-h-screen w-full bg-[#F8FAFC] py-12 px-4 dark:bg-slate-800/70">
        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-md space-y-5 dark:bg-[#111827] dark:border-slate-800">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto dark:bg-emerald-950/60 dark:text-emerald-400">
            <Lock className="w-7 h-7" />
          </div>
          <div className="text-center space-y-1">
            <span className="text-xs font-extrabold text-emerald-600">
              {paymentChallenge.method} · HMAC-SHA256 Gateway
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 font-display dark:text-slate-100">
              {language === 'ne' ? 'भुक्तानी प्रमाणीकरण पूरा गर्नुहोस्' : 'Verify & Authorize Payment'}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Order <strong>{paymentChallenge.orderNumber}</strong>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-sm dark:bg-slate-800/70 dark:border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Payable Amount</span>
              <span className="font-extrabold text-emerald-600 text-lg">
                {formatPrice(paymentChallenge.amount)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Transaction UUID</span>
              <span className="tabular-nums text-slate-700 truncate max-w-[220px] dark:text-slate-200">
                {paymentChallenge.transactionUuid}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Merchant Code</span>
              <span className="tabular-nums text-slate-700 dark:text-slate-200">{paymentChallenge.productCode}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={verifyingPayment}
            onClick={handleVerifyGateway}
            className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            {verifyingPayment ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
            <span>{verifyingPayment ? 'Verifying Signature...' : `Confirm & Verify ${paymentChallenge.method} Payment`}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate(`/orders/${paymentChallenge.orderId}`)}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-slate-500 hover:text-slate-700 cursor-pointer dark:text-slate-400 dark:hover:text-slate-100"
          >
            {language === 'ne' ? 'अर्डर ट्र्याक पृष्ठमा जानुहोस्' : 'Continue to Order Tracking (Pending Payment)'}
          </button>
        </div>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">{t('checkout.emptyTitle')}</h2>
        <p className="text-xs text-slate-500 mt-2 mb-6 dark:text-slate-400">{t('checkout.emptySub')}</p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2.5 rounded-full bg-emerald-600 text-white font-bold text-xs cursor-pointer"
        >
          {t('checkout.browseMarketplace')}
        </button>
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
              <div className="pt-2">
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#059669] dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-400 dark:bg-slate-800/70 dark:focus:bg-slate-900"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1 dark:text-slate-400">
                  Required so our delivery rider &amp; store can coordinate doorstep delivery (10-digit Nepal mobile: 98XXXXXXXX / 97XXXXXXXX).
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-4 dark:bg-[#111827] dark:border-slate-800">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="w-7 h-7 rounded-full bg-[#059669] text-white font-extrabold text-xs flex items-center justify-center tabular-nums">2</span>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight dark:text-slate-100">{t('checkout.step2Title')}</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isOutsideExpressZone}
                  onClick={() => !isOutsideExpressZone && setDeliveryOption('EXPRESS_12_MINS')}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${isOutsideExpressZone
                    ? 'opacity-70 cursor-not-allowed bg-slate-100 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                    : deliveryOption === 'EXPRESS_12_MINS'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 cursor-pointer'
                      : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 cursor-pointer'
                    }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isOutsideExpressZone ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300' : 'bg-emerald-600 text-white'}`}>
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{t('checkout.instantTitle')}</span>
                      {!isOutsideExpressZone && (
                        <span className="text-xs font-extrabold bg-emerald-600 text-white px-2 py-0.5 rounded">{t('checkout.fastestBadge')}</span>
                      )}
                    </div>
                    {isOutsideExpressZone ? (
                      <p className="text-xs text-amber-700 dark:text-amber-300 font-semibold mt-1 leading-relaxed">
                        Instant delivery is unavailable for this location (Outside {maxAllowedExpressKm} km express radius, {maxDistanceKm.toFixed(1)} km away) — Switched to Standard Delivery
                      </p>
                    ) : (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{t('checkout.instantSub')}</p>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryOption('SCHEDULED_TODAY')}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${deliveryOption === 'SCHEDULED_TODAY'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500'
                    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800'
                    }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{t('checkout.eveningTitle')}</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{t('checkout.eveningSub')}</p>
                  </div>
                </button>
              </div>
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
                {(cart.vendor_groups || []).map((group, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 dark:bg-slate-800/70 dark:border-slate-800">
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-200 text-sm font-bold text-slate-800 dark:text-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Store className="w-4 h-4 text-emerald-600" />
                        <span>{group?.vendor?.name || (group as any)?.vendor_name || 'Local Store'}</span>
                      </div>
                      <span className="text-slate-500 font-semibold text-xs dark:text-slate-400">
                        {(group?.delivery_fee ?? 0) === 0 ? t('common.freeDelivery') : t('cart.deliveryLabel', { amount: formatPrice(group?.delivery_fee ?? 0) })}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {(group.items || []).map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm py-1">
                          <div className="flex flex-col truncate pr-2">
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
                          <span className="font-extrabold text-slate-900 tabular-nums shrink-0 dark:text-slate-100">{formatPrice(item.total_price)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-4 dark:bg-[#111827] dark:border-slate-800">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="w-7 h-7 rounded-full bg-[#059669] text-white font-extrabold text-xs flex items-center justify-center tabular-nums">4</span>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight dark:text-slate-100">{t('checkout.step4Title')}</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                  className={`p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer ${paymentMethod === 'CASH_ON_DELIVERY' ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500' : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800'
                    }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <Banknote className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">{t('checkout.codTitle')}</span>
                    <span className="text-xs text-slate-600 dark:text-slate-300">{t('checkout.codSub')}</span>
                  </div>
                </button>

                <button
                  type="button"
                  disabled
                  className="p-4 rounded-2xl border text-left flex items-center justify-between gap-3 opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-green-600 text-white flex items-center justify-center shrink-0 font-extrabold text-sm">eS</div>
                    <div>
                      <span className="text-sm font-bold text-slate-900 dark:text-white block">{t('checkout.esewaTitle')}</span>
                      <span className="text-xs text-slate-600 dark:text-slate-300">{t('checkout.esewaSub')}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">Coming Soon</span>
                </button>

                <button
                  type="button"
                  disabled
                  className="p-4 rounded-2xl border text-left flex items-center justify-between gap-3 opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-700 text-white flex items-center justify-center shrink-0 font-extrabold text-sm">Kh</div>
                    <div>
                      <span className="text-sm font-bold text-slate-900 dark:text-white block">{t('checkout.khaltiTitle')}</span>
                      <span className="text-xs text-slate-600 dark:text-slate-300">{t('checkout.khaltiSub')}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">Coming Soon</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('CARD')}
                  className={`p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer ${paymentMethod === 'CARD' ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500' : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800'
                    }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[#4F46E5] dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">{t('checkout.cardTitle')}</span>
                    <span className="text-xs text-slate-600 dark:text-slate-300">{t('checkout.cardSub')}</span>
                  </div>
                </button>
              </div>

              <div className="pt-2">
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
