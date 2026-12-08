import React from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { PendingGatewayPayment } from '../../hooks/useChatConcierge';
import { Language, Order } from '../../types';

interface ChatPlacedOrderCardProps {
  order: Order;
  language: Language;
  assignedLocationLabel: string;
  pendingPayment?: PendingGatewayPayment | null;
  paymentVerified?: boolean;
  isVerifying: boolean;
  formatPrice: (amount: number) => string;
  onVerifyPayment: () => void;
  onTrackOrder: () => void;
}

export default function ChatPlacedOrderCard({
  order,
  language,
  assignedLocationLabel,
  pendingPayment,
  paymentVerified,
  isVerifying,
  formatPrice,
  onVerifyPayment,
  onTrackOrder,
}: ChatPlacedOrderCardProps) {
  return (
    <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 shadow-2xs space-y-2 dark:bg-[#111827] dark:border-emerald-800/70">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[#059669] font-bold text-xs tabular-nums">
          <CheckCircle2 className="w-4 h-4" />
          <span>Order Confirmed: {order.order_number}</span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-[#059669] tabular-nums dark:bg-emerald-950/60 dark:border-emerald-800/70">
          {formatPrice(order.total_amount)}
        </span>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Delivering to <strong>{order.delivery_address?.area || assignedLocationLabel}</strong> (
        <span className="tabular-nums">{order.estimated_delivery_mins || 12}</span> mins) · {order.payment_method}
      </p>

      {pendingPayment && !paymentVerified && (
        <button
          type="button"
          disabled={isVerifying}
          onClick={onVerifyPayment}
          className="w-full py-2 px-3 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>{isVerifying ? 'Verifying...' : `Authorize ${pendingPayment.method} Payment`}</span>
        </button>
      )}

      <button
        type="button"
        onClick={onTrackOrder}
        className="w-full py-2 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <span>{language === 'ne' ? 'लाइभ अर्डर ट्र्याक गर्नुहोस्' : 'Track Live Order'}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
