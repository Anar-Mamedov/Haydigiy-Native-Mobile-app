import { Iyzico3dsInitializeResponseDto, PaymentRouterResponseDto } from '@/services/checkout.service';
import {
  CardFormValues,
  DirectPostForm,
  GarantiFormData,
  Iyzico3dsHandoff,
  ThreeDSPayload,
} from '@/types/checkout.types';
import {
  isGarantiRouterResponse,
  isIyzicoRouterResponse,
  mapDirectPostForm,
  mapGarantiForm,
  mapIyzico3dsHandoff,
} from '../api/checkout.mapper';
import { buildDirectPostFormHtml } from './build-direct-post-form-html';

/** Answers that need no Garanti pre-confirm: the backend has already claimed the order. */
export type PreparedHandoff =
  | { kind: 'direct-post'; form: DirectPostForm }
  | { kind: 'hosted-3ds'; handoff: Iyzico3dsHandoff };

export type PaymentRouterHandoff =
  | { kind: 'hosted-3ds'; handoff: Iyzico3dsHandoff }
  | { kind: 'garanti-form'; form: GarantiFormData };

/**
 * Reads the answer of a payment the backend prepared: a bank form the device posts the
 * card to (`directPost`), otherwise a 3DS page the bank already rendered.
 */
export function resolvePreparedHandoff(
  response: Iyzico3dsInitializeResponseDto | PaymentRouterResponseDto,
): PreparedHandoff {
  const form = mapDirectPostForm(response);
  if (form) return { kind: 'direct-post', form };

  const handoff = mapIyzico3dsHandoff(response);
  if (!handoff) throw new Error(response.message ?? 'İyzico ödeme sayfası açılamadı.');
  return { kind: 'hosted-3ds', handoff };
}

/**
 * Reads the `/payment-router` answer: either a 3DS page the bank already rendered
 * (`threeDSHtmlContent`, sent for Enpara single payments and installment payments)
 * or the Garanti form fields the app posts itself. Errors and unsupported gateways
 * throw a user-facing message.
 */
export function resolvePaymentRouterHandoff(
  response: PaymentRouterResponseDto,
  installmentCount: number,
): PaymentRouterHandoff {
  if (response.status === 'error') {
    throw new Error(response.message ?? 'Ödeme işlemi başlatılamadı.');
  }

  if (isIyzicoRouterResponse(response)) {
    const handoff = mapIyzico3dsHandoff(response);
    if (!handoff) throw new Error(response.message ?? 'İyzico ödeme sayfası açılamadı.');
    return { kind: 'hosted-3ds', handoff };
  }

  if (!isGarantiRouterResponse(response)) {
    throw new Error(
      'Bu ödeme için kart altyapısı şu an kullanılamıyor. Lütfen daha sonra tekrar deneyin.',
    );
  }

  return { kind: 'garanti-form', form: mapGarantiForm(response, installmentCount) };
}

/** What the payment WebView opens for a prepared payment. */
export function toThreeDSPayload(handoff: PreparedHandoff, card: CardFormValues): ThreeDSPayload {
  if (handoff.kind === 'hosted-3ds') return handoff.handoff;
  return { kind: 'direct-post-form', html: buildDirectPostFormHtml(handoff.form, card) };
}
