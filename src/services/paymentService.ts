import { PaymentCancelResponse, PaymentInitiateResponse, PaymentVerifyResponse } from '../types';
import { httpClient } from './httpClient';

export interface VerifyPaymentPayload {
  order_id?: string;
  transaction_reference?: string;
  transaction_uuid?: string;
  signature?: string;
  gateway_ref?: string;
  data?: string;
  pidx?: string;
  status?: string;
  total_amount?: string;
  callback_data?: Record<string, unknown>;
}

export const paymentService = {
  initiatePayment(
    orderId: string,
    method: string,
    returnUrl?: string
  ): Promise<PaymentInitiateResponse> {
    const resolvedReturnUrl =
      returnUrl ||
      (typeof window !== 'undefined'
        ? `${window.location.origin}/payment/callback?provider=${encodeURIComponent(method)}&order_id=${encodeURIComponent(orderId)}`
        : 'http://localhost:3000/payment/callback');
    return httpClient.request<PaymentInitiateResponse>('/payments/initiate/', {
      method: 'POST',
      body: JSON.stringify({
        order_id: orderId,
        method,
        return_url: resolvedReturnUrl,
      }),
    });
  },

  verifyPayment(payload: VerifyPaymentPayload): Promise<PaymentVerifyResponse> {
    return httpClient.request<PaymentVerifyResponse>('/payments/verify/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  cancelPayment(payload: {
    order_id?: string;
    transaction_reference?: string;
    transaction_uuid?: string;
    reason?: string;
  }): Promise<PaymentCancelResponse> {
    return httpClient.request<PaymentCancelResponse>('/payments/cancel/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
