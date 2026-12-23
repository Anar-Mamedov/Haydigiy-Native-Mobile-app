import { apiClient } from '@/lib/axios';
import { appEnv } from '@/lib/env';

/** A payment option from `GET /payment-types` (credit_card, kapida_odeme, …). */
export interface PaymentTypeDto {
  id: number;
  name: string;
  slug: string;
  commission_rate: number;
  service_fee: number;
  sort_order: number;
  description?: string | null;
  max_order_total?: number | string | null;
}

interface PaymentTypesResponseDto {
  status?: boolean;
  data?: PaymentTypeDto[];
  cod_restriction_message?: string | null;
}

export interface PaymentTypesDto {
  types: PaymentTypeDto[];
  /** Why cash on delivery is closed for this customer; null when it is not restricted. */
  cod_restriction_message: string | null;
}

/** Available payment methods for the checkout payment-options list. */
export async function getPaymentTypesDto(): Promise<PaymentTypesDto> {
  if (!appEnv.apiBaseUrl) return { types: [], cod_restriction_message: null };
  const response = await apiClient.get<PaymentTypesResponseDto>('/payment-types');
  return {
    types: Array.isArray(response.data?.data) ? response.data.data : [],
    cod_restriction_message: response.data?.cod_restriction_message ?? null,
  };
}
