import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, RefreshCw, XCircle, ArrowRight, ShoppingBag } from 'lucide-react';
import { paymentService } from '../../services';
import { useCartContext } from '../../context/CartContext';

type CallbackState = 'verifying' | 'success' | 'cancelled' | 'failed';

export default function PaymentCallbackPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshCart } = useCartContext();
  const executedRef = useRef(false);

  const [state, setState] = useState<CallbackState>('verifying');
  const [message, setMessage] = useState<string>('Confirming payment signature with OyoPasal server...');
  const [orderId, setOrderId] = useState<string>('');
  const [orderNumber, setOrderNumber] = useState<string>('');
  const [transactionRef, setTransactionRef] = useState<string>('');

  useEffect(() => {
    if (executedRef.current) return;
    executedRef.current = true;

    let stored: Record<string, any> = {};
    try {
      const raw = sessionStorage.getItem('oyo_pending_payment');
      if (raw) stored = JSON.parse(raw);
    } catch {
      stored = {};
    }

    const encodedData = searchParams.get('data') || '';
    const pidx = searchParams.get('pidx') || String(stored.pidx || '');
    const statusParam = (searchParams.get('status') || '').trim();
    const signature = searchParams.get('signature') || String(stored.signature || '');
    const txRef =
      searchParams.get('transaction_uuid') ||
      searchParams.get('transaction_reference') ||
      String(stored.transactionUuid || '');
    const queryOrderId = searchParams.get('order_id') || String(stored.orderId || '');
    const isFailureRoute = location.pathname.includes('/failure');
    const isCancelledStatus =
      isFailureRoute ||
      ['user canceled', 'canceled', 'cancelled', 'expired', 'failed'].includes(statusParam.toLowerCase());

    setOrderId(queryOrderId);
    setOrderNumber(String(stored.orderNumber || ''));
    setTransactionRef(txRef);

    const runVerification = async () => {
      if (isCancelledStatus) {
        try {
          if (txRef || queryOrderId) {
            await paymentService.cancelPayment({
              order_id: queryOrderId || undefined,
              transaction_reference: txRef || undefined,
              reason: statusParam ? `Gateway status: ${statusParam}` : 'Payment cancelled at gateway',
            });
          }
          await refreshCart();
        } catch {
          // Ignore secondary cleanup error if order was already released
        } finally {
          sessionStorage.removeItem('oyo_pending_payment');
        }
        setState('cancelled');
        setMessage('Payment was cancelled or did not complete. Any reserved items have been released back to stock.');
        return;
      }

      if (!encodedData && !pidx && !txRef) {
        setState('failed');
        setMessage('Missing gateway transaction parameters. Please check your order history or try again.');
        return;
      }

      try {
        const res = await paymentService.verifyPayment({
          order_id: queryOrderId || undefined,
          transaction_reference: txRef || undefined,
          transaction_uuid: txRef || undefined,
          data: encodedData || undefined,
          pidx: pidx || undefined,
          status: statusParam || undefined,
          signature: signature || undefined,
        });

        sessionStorage.removeItem('oyo_pending_payment');
        await refreshCart();

        if (res.success) {
          setOrderId(res.order_id || queryOrderId);
          setOrderNumber(res.order_number || String(stored.orderNumber || ''));
          setTransactionRef(res.transaction_reference || res.transaction_uuid || txRef);
          setState('success');
          setMessage(res.message || 'Payment verified and confirmed successfully!');
        } else {
          setState('failed');
          setMessage(res.message || 'Payment could not be verified. Reserved inventory has been released.');
        }
      } catch (err: unknown) {
        sessionStorage.removeItem('oyo_pending_payment');
        await refreshCart();
        const errMsg =
          err instanceof Error
            ? err.message
            : 'Payment verification failed. Held inventory reservations have been released.';
        setState('failed');
        setMessage(errMsg);
      }
    };

    void runVerification();
  }, [location.pathname, refreshCart, searchParams]);

  return (
    <div className="min-h-[75vh] w-full bg-[#F8FAFC] dark:bg-[#0B1120] py-14 px-4 flex items-center justify-center">
      <div className="max-w-md w-full bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm text-center space-y-5">
        {state === 'verifying' && (
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
            <RefreshCw className="w-7 h-7 animate-spin" />
          </div>
        )}
        {state === 'success' && (
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
        )}
        {(state === 'cancelled' || state === 'failed') && (
          <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <XCircle className="w-7 h-7" />
          </div>
        )}

        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 font-display">
            {state === 'verifying' && 'Verifying Payment...'}
            {state === 'success' && 'Payment Confirmed'}
            {state === 'cancelled' && 'Payment Cancelled'}
            {state === 'failed' && 'Payment Verification Failed'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
        </div>

        {(orderNumber || transactionRef) && (
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5 text-left">
            {orderNumber && (
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Order Number</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">{orderNumber}</span>
              </div>
            )}
            {transactionRef && (
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Reference</span>
                <span className="font-mono text-slate-700 dark:text-slate-200 truncate">{transactionRef}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-2">
          {orderId && state === 'success' && (
            <button
              type="button"
              onClick={() => navigate(`/orders/${orderId}`)}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Track Order Live</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {(state === 'cancelled' || state === 'failed') && (
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Return to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>
    </div>
  );
}
