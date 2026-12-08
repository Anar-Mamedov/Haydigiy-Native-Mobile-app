import type {
  AssistantBlock,
  AssistantOperationTopic,
  AssistantResolutionKind,
  AssistantResolutionOffer,
} from '@/types/assistant.types';

/**
 * Haydi Asistan çözüm ölçümü: sunucu alanlarının doğrulanması ve sonuç eşlemesi (saf yardımcılar).
 * Ölçüm hiçbir zaman ana akışı bozmaz: bozuk alan yok sayılır, kart açılmaz, başlık gönderilmez.
 */

const RESOLUTION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KINDS: readonly AssistantResolutionKind[] = ['question', 'support', 'operation'];
/** Web yolları: `/hesabim/iade-olustur/{id}`, `/m/hesabim/iade-olustur/{id}`, `/hesabim/siparis-iptal/{id}`, `/m/siparis-iptal/{id}`. */
const OPERATION_PATH = /\/(iade-olustur|siparis-iptal)\/(\d+)(?=[/?#]|$)/;
const TOPIC_BY_SEGMENT: Record<string, AssistantOperationTopic> = {
  'iade-olustur': 'iade',
  'siparis-iptal': 'iptal',
};

export const RATING_COMMENT_MAX = 200;

type Raw = Record<string, unknown>;
const asRecord = (value: unknown): Raw | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Raw) : null;

export const isResolutionId = (value: unknown): value is string =>
  typeof value === 'string' && RESOLUTION_ID.test(value);

/** Turn cevabındaki `resolution`; alan yoksa ya da bozuksa `null` (ölçüm arayüzü gösterilmez). */
export function parseResolutionOffer(value: unknown): AssistantResolutionOffer | null {
  const raw = asRecord(value);
  if (!raw || !isResolutionId(raw.id) || !KINDS.includes(raw.kind as AssistantResolutionKind)) return null;
  return { id: raw.id, kind: raw.kind as AssistantResolutionKind };
}

/** İade/iptal API cevabındaki `assistant_resolution: { id, kind: 'rating' }` → kimlik. */
export function parseOperationRatingId(data: unknown): string | null {
  const raw = asRecord(asRecord(data)?.assistant_resolution);
  return raw && raw.kind === 'rating' && isResolutionId(raw.id) ? raw.id : null;
}

/** Hata cevabı (422 manuel inceleme, 500) da aynı alanı taşıyabilir. */
export const operationRatingIdFromError = (error: unknown): string | null =>
  parseOperationRatingId((error as { response?: { data?: unknown } } | null)?.response?.data);

export interface OperationTarget {
  topic: AssistantOperationTopic;
  orderId: number;
}

const targetFromHref = (href: string): OperationTarget | null => {
  const match = OPERATION_PATH.exec(href);
  const orderId = match ? Number(match[2]) : 0;
  return match && orderId > 0 ? { topic: TOPIC_BY_SEGMENT[match[1]], orderId } : null;
};

/** İşlem cevabındaki iade/iptal sayfa düğmesinden işlem türü ve sipariş no. */
export function operationTargetFromBlocks(blocks: readonly AssistantBlock[]): OperationTarget | null {
  for (const block of blocks) {
    if (block.type !== 'link_button' || (block.kind !== 'iade' && block.kind !== 'iptal')) continue;
    const target = targetFromHref(block.href.mobile) ?? targetFromHref(block.href.desktop);
    if (target && target.topic === block.kind) return target;
  }
  return null;
}

/** Ölçüm isteğinin sonucu: kart buna göre teşekkür, "daha önce" bilgisi, gizlenme ya da yeniden deneme gösterir. */
export type ResolutionOutcome = 'ok' | 'conflict' | 'gone' | 'error';

/** 409: oturumda farklı bir yanıt/değerlendirme · 401/403/404: ölçüm kaydı yok ya da kapalı · diğerleri yeniden denenebilir. */
export function outcomeFromStatus(status: number): ResolutionOutcome {
  if (status >= 200 && status < 300) return 'ok';
  if (status === 409) return 'conflict';
  if (status === 401 || status === 403 || status === 404) return 'gone';
  return 'error';
}

export type ResolutionAnswer = 'yes' | 'no';

export interface RatingInput {
  stars: number;
  comment: string;
}

/** Değerlendirme gövdesi: boş yorum gönderilmez, yorum 200 karakterle sınırlanır. */
export function ratingBody(id: string, { stars, comment }: RatingInput): Record<string, unknown> {
  const trimmed = comment.trim().slice(0, RATING_COMMENT_MAX);
  return {
    id,
    action: 'rating',
    stars: Math.min(5, Math.max(1, Math.round(stars))),
    ...(trimmed ? { comment: trimmed } : {}),
  };
}
