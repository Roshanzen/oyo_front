export type PaymentMethod = 'CASH_ON_DELIVERY' | 'ESEWA' | 'KHALTI' | 'CARD';

export interface PendingPaymentChallenge {
  orderId: string;
  orderNumber: string;
  method: string;
  amount: number;
  transactionUuid: string;
  signature: string;
  productCode: string;
  actionUrl?: string | null;
  paymentUrl?: string | null;
  pidx?: string | null;
  fields?: Record<string, string>;
  gatewayError?: string | null;
}

export interface PaymentInitiateResponse {
  success: boolean;
  payment_id?: number;
  order_id?: string;
  order_number?: string;
  method?: string;
  amount?: number;
  currency?: string;
  transaction_reference?: string;
  transaction_uuid?: string;
  product_code?: string;
  signature?: string;
  mode?: string;
  action_url?: string | null;
  payment_url?: string | null;
  pidx?: string | null;
  fields?: Record<string, string>;
  gateway_error?: string | null;
  gateway_data?: Record<string, unknown>;
  data?: Partial<PaymentInitiateResponse>;
}

export interface PaymentVerifyResponse {
  success: boolean;
  payment_status: string;
  transaction_uuid: string;
  transaction_reference?: string;
  order_id?: string;
  order_number: string;
  message?: string;
  detail?: string;
}

export interface PaymentCancelResponse {
  success: boolean;
  payment_status?: string;
  order_number?: string;
  released_reservations?: number;
  detail?: string;
}
