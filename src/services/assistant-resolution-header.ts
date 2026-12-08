/**
 * Asistan'ın yönlendirdiği iade/iptal gönderiminde ölçüm kimliği bu başlıkla gider; sunucu işlem sonucunda
 * `assistant_resolution` döndürür. Kimlik yoksa (standart site işlemi) başlık eklenmez.
 */
export const ASSISTANT_RESOLUTION_HEADER = 'X-Assistant-Resolution';

export const assistantResolutionHeaders = (resolutionId?: string | null): Record<string, string> =>
  resolutionId ? { [ASSISTANT_RESOLUTION_HEADER]: resolutionId } : {};
