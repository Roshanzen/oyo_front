import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { useCartContext } from '../context/CartContext';
import { useLanguageContext } from '../context/LanguageContext';
import { useLocationContext } from '../context/LocationContext';
import { useToastContext } from '../context/ToastContext';
import { cartService, orderService, paymentService } from '../services';
import { ActiveCouponItem, PaymentMethod, PendingPaymentChallenge } from '../types';
import {
  calculateDistanceInKm,
  extractCoordinates,
  isValidNepalMobile,
  normalizeNepalPhone,
  ROAD_ROUTING_MULTIPLIER,
} from '../utils';

export function useCheckout() {
  const navigate = useNavigate();
  const { cart, applyCoupon, removeCoupon, removeCartItem, refreshCart, setCartDrawerOpen } = useCartContext();
  const { user, setUserDirect, setLoginModalOpen } = useAuthContext();
  const { currentAddress, customerCoordinates, setLocationModalOpen, vendors } = useLocationContext();
  const { showToast } = useToastContext();
  const { language } = useLanguageContext();

  const [deliveryOption, setDeliveryOption] = useState<'EXPRESS_12_MINS' | 'STANDARD_OFFICE' | 'MORNING_SLOT' | 'SCHEDULED_TODAY' | 'SCHEDULED_DELIVERY'>('EXPRESS_12_MINS');
  const [scheduledDate, setScheduledDate] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState<string>('10:00 AM - 12:00 PM');
  const [alternatePhone, setAlternatePhone] = useState<string>('');
  const [paymentMethod, setPaymentMethodState] = useState<PaymentMethod>('CASH_ON_DELIVERY');
  const setPaymentMethod = useCallback((_next: PaymentMethod) => {
    // Only Cash on Delivery is enabled while online payment wallets are Coming Soon
    setPaymentMethodState('CASH_ON_DELIVERY');
  }, []);
  const [orderNotes, setOrderNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [activeCoupons, setActiveCoupons] = useState<ActiveCouponItem[]>([]);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [cancellingPayment, setCancellingPayment] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [paymentChallenge, setPaymentChallenge] = useState<PendingPaymentChallenge | null>(null);
  const [deliveryPhone, setDeliveryPhoneState] = useState<string>(() => {
    const initial =
      currentAddress?.phone ||
      (currentAddress as any)?.recipient_phone ||
      user?.phone ||
      (user as any)?.phone_number ||
      '';
    return normalizeNepalPhone(initial) || '';
  });

  const setDeliveryPhone = useCallback((nextVal: string) => {
    setDeliveryPhoneState(nextVal);
    if (isValidNepalMobile(nextVal)) {
      setValidationError('');
    }
  }, []);

  useEffect(() => {
    const addrCandidate =
      normalizeNepalPhone(currentAddress?.phone || (currentAddress as any)?.recipient_phone) || '';
    const userCandidate =
      normalizeNepalPhone(user?.phone || (user as any)?.phone_number) || '';
    const candidate = addrCandidate || userCandidate;

    if (candidate) {
      setDeliveryPhoneState((prev) => {
        // Always sync to the newly selected address phone or replace any empty/invalid value
        if (addrCandidate && prev !== addrCandidate) {
          return addrCandidate;
        }
        return isValidNepalMobile(prev) ? prev : candidate;
      });
      setValidationError('');
    }
  }, [
    currentAddress?.id,
    currentAddress?.phone,
    (currentAddress as any)?.recipient_phone,
    user?.phone,
    (user as any)?.phone_number,
  ]);

  useEffect(() => {
    if (isValidNepalMobile(deliveryPhone)) {
      setValidationError('');
    }
  }, [deliveryPhone]);

  // Hyperlocal delivery radius verification
  const { maxDistanceKm, maxAllowedExpressKm, isOutsideExpressZone } = useMemo(() => {
    const activeCoords = extractCoordinates(currentAddress) ?? customerCoordinates;
    if (!activeCoords) {
      return { maxDistanceKm: 0, maxAllowedExpressKm: 15.0, isOutsideExpressZone: false };
    }

    const cartVendorIds = new Set<string>();
    if (cart?.vendor_groups) {
      cart.vendor_groups.forEach((g) => {
        if (g.vendor?.id) cartVendorIds.add(String(g.vendor.id));
      });
    }
    if (cart?.items) {
      cart.items.forEach((it) => {
        if (it.product?.vendor?.id) cartVendorIds.add(String(it.product.vendor.id));
      });
    }

    const storeCoordsList: { lat: number; lng: number; maxRadius: number }[] = [];

    if (cart?.vendor_groups) {
      cart.vendor_groups.forEach((g: any) => {
        const v = g.vendor;
        if (v && typeof v.lat === 'number' && typeof v.lng === 'number') {
          storeCoordsList.push({ lat: v.lat, lng: v.lng, maxRadius: v.max_local_delivery_km ?? 15.0 });
        }
      });
    }
    if (cart?.items) {
      cart.items.forEach((it: any) => {
        const v = it.product?.vendor;
        const st = it.product?.store;
        const lat = typeof st?.latitude === 'number' ? st.latitude : (typeof v?.lat === 'number' ? v.lat : undefined);
        const lng = typeof st?.longitude === 'number' ? st.longitude : (typeof v?.lng === 'number' ? v.lng : undefined);
        if (lat !== undefined && lng !== undefined) {
          storeCoordsList.push({ lat, lng, maxRadius: st?.max_local_delivery_km ?? v?.max_local_delivery_km ?? 15.0 });
        }
      });
    }

    cartVendorIds.forEach((vId) => {
      const v = (vendors || []).find((vend) => String(vend.id) === vId || vend.slug === vId);
      if (v && typeof v.lat === 'number' && typeof v.lng === 'number') {
        storeCoordsList.push({
          lat: v.lat,
          lng: v.lng,
          maxRadius: typeof v.max_local_delivery_km === 'number' ? v.max_local_delivery_km : 15.0,
        });
      }
    });

    let maxDist = 0;
    let minAllowedExpress = 15.0;

    storeCoordsList.forEach((store) => {
      const dist = calculateDistanceInKm(store.lat, store.lng, activeCoords.lat, activeCoords.lng) * ROAD_ROUTING_MULTIPLIER;
      if (dist > maxDist) maxDist = dist;
      if (store.maxRadius < minAllowedExpress) minAllowedExpress = store.maxRadius;
    });

    const isOutside = maxDist > minAllowedExpress;
    return {
      maxDistanceKm: Math.round(maxDist * 10) / 10,
      maxAllowedExpressKm: minAllowedExpress,
      isOutsideExpressZone: isOutside,
    };
  }, [currentAddress, customerCoordinates, cart, vendors]);

  // If outside express zone, ensure standard delivery is selected
  useEffect(() => {
    if (isOutsideExpressZone && deliveryOption === 'EXPRESS_12_MINS') {
      setDeliveryOption('SCHEDULED_TODAY');
    }
  }, [isOutsideExpressZone, deliveryOption]);

  useEffect(() => {
    async function checkCart() {
      if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
        setValidationError('');
        return;
      }
      if (isOutsideExpressZone && deliveryOption === 'EXPRESS_12_MINS') {
        return;
      }
      try {
        const cleanPhone =
          normalizeNepalPhone(deliveryPhone) ||
          normalizeNepalPhone(currentAddress?.phone || (currentAddress as any)?.recipient_phone) ||
          normalizeNepalPhone(user?.phone || (user as any)?.phone_number) ||
          '';
        await orderService.validateCheckout({
          delivery_option: deliveryOption,
          ...(cleanPhone
            ? {
                delivery_phone: cleanPhone,
                phone_number: cleanPhone,
                ...(currentAddress
                  ? {
                      shipping_address: {
                        ...currentAddress,
                        phone: cleanPhone,
                        recipient_phone: cleanPhone,
                      },
                    }
                  : {}),
              }
            : {}),
          ...(cleanPhone && currentAddress?.id ? { address_id: currentAddress.id } : {}),
          ...(typeof currentAddress?.lat === 'number' && typeof currentAddress?.lng === 'number'
            ? { latitude: currentAddress.lat, longitude: currentAddress.lng }
            : {}),
        });
        setValidationError('');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unable to validate checkout cart items.';
        console.warn('[Checkout Validate] 400/validation error:', msg, (err as any)?.data);
        setValidationError(msg);
      }
    }
    if (!paymentChallenge) {
      checkCart();
    }
  }, [cart?.item_count, cart?.items?.length, paymentChallenge, deliveryOption, isOutsideExpressZone, currentAddress?.id, deliveryPhone]);

  useEffect(() => {
    cartService
      .getActiveCoupons()
      .then((res: any) => {
        const list = Array.isArray(res?.results) ? res.results : Array.isArray(res) ? res : [];
        setActiveCoupons(list);
      })
      .catch(() => {});
  }, []);

  const handleApplyCoupon = useCallback(
    async (codeToApply?: string) => {
      const target = (codeToApply ?? couponCode).trim();
      if (!target) return;
      setCouponError('');
      try {
        await applyCoupon(target);
        if (!codeToApply) setCouponCode('');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Invalid coupon';
        setCouponError(msg);
      }
    },
    [applyCoupon, couponCode]
  );

  const handlePlaceOrder = useCallback(async () => {
    if (submittingOrder) return;

    if (!user) {
      showToast(
        language === 'ne' ? 'अर्डर गर्न कृपया पहिले लगइन गर्नुहोस्' : 'Please sign in to place your order',
        'info'
      );
      setLoginModalOpen(true);
      return;
    }
    if (!cart || !cart.items || cart.items.length === 0) {
      showToast('Your basket is empty. Please add items before checking out.', 'error');
      return;
    }
    if (!currentAddress) {
      showToast('Please select or add a delivery address', 'error');
      setLocationModalOpen(true);
      return;
    }

    const effectiveRawPhone =
      deliveryPhone ||
      currentAddress?.phone ||
      (currentAddress as any)?.recipient_phone ||
      user?.phone ||
      (user as any)?.phone_number ||
      '';
    const normalizedPhone = normalizeNepalPhone(effectiveRawPhone);
    if (!normalizedPhone || !isValidNepalMobile(effectiveRawPhone)) {
      const phoneErr = 'Please enter a valid 10-digit Nepal mobile number (98XXXXXXXX or 97XXXXXXXX) for delivery.';
      setValidationError(phoneErr);
      showToast(phoneErr, 'error');
      return;
    }

    let normalizedAltPhone = '';
    if (alternatePhone.trim()) {
      const normAlt = normalizeNepalPhone(alternatePhone);
      if (!normAlt || !isValidNepalMobile(alternatePhone)) {
        const altErr = 'Alternate Contact No. must be a valid 10-digit Nepal mobile number (or leave blank).';
        setValidationError(altErr);
        showToast(altErr, 'error');
        return;
      }
      normalizedAltPhone = normAlt;
    }

    if (deliveryOption === 'SCHEDULED_DELIVERY') {
      const now = new Date();
      const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (!scheduledDate || scheduledDate < todayIso || !scheduledTimeSlot.trim()) {
        const schedErr = 'Please choose today or a future delivery date and time slot for Scheduled Delivery.';
        setValidationError(schedErr);
        showToast(schedErr, 'error');
        return;
      }
    }

    setSubmittingOrder(true);
    setValidationError('');

    const syncedAddress = {
      ...currentAddress,
      phone: normalizedPhone,
      recipient_phone: normalizedPhone,
    };

    try {
      await orderService.validateCheckout({
        delivery_option: deliveryOption,
        ...(deliveryOption === 'SCHEDULED_DELIVERY'
          ? { scheduled_date: scheduledDate, scheduled_time_slot: scheduledTimeSlot }
          : {}),
        delivery_phone: normalizedPhone,
        ...(normalizedAltPhone ? { alternate_phone: normalizedAltPhone } : {}),
        phone_number: normalizedPhone,
        address_id: currentAddress.id,
        shipping_address: syncedAddress,
        ...(typeof currentAddress.lat === 'number' && typeof currentAddress.lng === 'number'
          ? { latitude: currentAddress.lat, longitude: currentAddress.lng }
          : {}),
      });

      const newOrder = await orderService.createOrder({
        address_id: currentAddress.id,
        delivery_address: syncedAddress,
        shipping_address: syncedAddress,
        delivery_phone: normalizedPhone,
        ...(normalizedAltPhone ? { alternate_phone: normalizedAltPhone } : {}),
        phone_number: normalizedPhone,
        payment_method: paymentMethod === 'CASH_ON_DELIVERY' ? 'cod' : paymentMethod,
        delivery_option: deliveryOption,
        ...(deliveryOption === 'SCHEDULED_DELIVERY'
          ? { scheduled_date: scheduledDate, scheduled_time_slot: scheduledTimeSlot }
          : {}),
        notes: orderNotes,
        ...(cart.coupon?.code ? { coupon_code: cart.coupon.code } : {}),
      });

      if (!newOrder || !newOrder.id) {
        throw new Error('Order creation was not acknowledged by the server. Please check your past orders.');
      }

      if (!normalizeNepalPhone(user.phone || (user as any).phone_number)) {
        setUserDirect({
          ...user,
          phone: normalizedPhone,
        });
      }

      setCartDrawerOpen(false);
      await refreshCart();

      if (paymentMethod !== 'CASH_ON_DELIVERY') {
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const returnUrl = origin
          ? `${origin}/payment/callback?provider=${encodeURIComponent(paymentMethod)}&order_id=${encodeURIComponent(newOrder.id)}`
          : undefined;
        const init = await paymentService.initiatePayment(newOrder.id, paymentMethod, returnUrl);
        const rawInit = ((init as any).data || init) as Record<string, any>;
        const gatewayData = (rawInit.gateway_data || {}) as Record<string, any>;
        const txUuid =
          rawInit.transaction_reference ||
          rawInit.transaction_uuid ||
          String(gatewayData.transaction_uuid || '');
        const challenge: PendingPaymentChallenge = {
          orderId: newOrder.id,
          orderNumber: newOrder.order_number,
          method: rawInit.method || paymentMethod,
          amount: Number(rawInit.amount || newOrder.total_amount || 0),
          transactionUuid: txUuid,
          signature: rawInit.signature || String(gatewayData.signature || ''),
          productCode: rawInit.product_code || String(gatewayData.product_code || ''),
          actionUrl: rawInit.action_url ?? gatewayData.action_url ?? null,
          paymentUrl: rawInit.payment_url ?? gatewayData.payment_url ?? null,
          pidx: rawInit.pidx ?? gatewayData.pidx ?? null,
          fields: (rawInit.fields ?? gatewayData.fields ?? undefined) as Record<string, string> | undefined,
          gatewayError: rawInit.gateway_error ?? gatewayData.error ?? null,
        };
        if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
          try {
            sessionStorage.setItem(
              'oyo_pending_payment',
              JSON.stringify({
                orderId: challenge.orderId,
                orderNumber: challenge.orderNumber,
                method: challenge.method,
                transactionUuid: challenge.transactionUuid,
                pidx: challenge.pidx,
                signature: challenge.signature,
                amount: challenge.amount,
              })
            );
          } catch {
            // ignore storage quota errors
          }
        }
        setPaymentChallenge(challenge);
        return;
      }

      showToast(
        language === 'ne' ? 'अर्डर सफल भयो!' : 'Order confirmed! Preparing your items.',
        'success'
      );
      navigate(`/orders/${newOrder.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to place order';
      console.warn('[Checkout Place Order] Validation/order error:', msg, (err as any)?.data);
      setValidationError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmittingOrder(false);
    }
  }, [
    alternatePhone,
    cart,
    currentAddress,
    deliveryOption,
    deliveryPhone,
    language,
    navigate,
    orderNotes,
    paymentMethod,
    refreshCart,
    scheduledDate,
    scheduledTimeSlot,
    setCartDrawerOpen,
    setLocationModalOpen,
    setLoginModalOpen,
    showToast,
    submittingOrder,
    user,
  ]);

  const handleVerifyGateway = useCallback(async () => {
    if (!paymentChallenge) return;
    setVerifyingPayment(true);
    try {
      const res = await paymentService.verifyPayment({
        order_id: paymentChallenge.orderId,
        transaction_reference: paymentChallenge.transactionUuid,
        transaction_uuid: paymentChallenge.transactionUuid,
        signature: paymentChallenge.signature,
        pidx: paymentChallenge.pidx || undefined,
      });
      if (res.success) {
        if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('oyo_pending_payment');
        }
        showToast(
          language === 'ne'
            ? `भुक्तानी प्रमाणित भयो (${paymentChallenge.method})! अर्डर पठाइँदैछ।`
            : `Payment verified via ${paymentChallenge.method}! Order confirmed.`,
          'success'
        );
        navigate(`/orders/${paymentChallenge.orderId}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Payment verification failed';
      showToast(msg, 'error');
    } finally {
      setVerifyingPayment(false);
    }
  }, [language, navigate, paymentChallenge, showToast]);

  const handleCancelGateway = useCallback(async () => {
    if (!paymentChallenge) return;
    setCancellingPayment(true);
    try {
      await paymentService.cancelPayment({
        order_id: paymentChallenge.orderId,
        transaction_reference: paymentChallenge.transactionUuid,
        reason: 'Customer cancelled gateway payment before completion',
      });
      if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem('oyo_pending_payment');
      }
      setPaymentChallenge(null);
      await refreshCart();
      showToast(
        language === 'ne'
          ? 'भुक्तानी रद्द गरियो र होल्ड गरिएको स्टक फुकुवा गरियो।'
          : 'Payment cancelled and held stock reservations released.',
        'info'
      );
      navigate('/checkout');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to cancel payment';
      showToast(msg, 'error');
    } finally {
      setCancellingPayment(false);
    }
  }, [language, navigate, paymentChallenge, refreshCart, showToast]);

  return {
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
  };
}
