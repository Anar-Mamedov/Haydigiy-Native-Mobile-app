import { apiClient } from '@/lib/axios';

/**
 * İade/iptal sonucundaki memnuniyet: `POST /assistant/operation-rating`, mevcut MÜŞTERİ oturumuyla
 * (paylaşılan istemci site token'ını ekler). Gövde sohbet puanıyla aynıdır; başarı 204. Sohbetin yeniden
 * açılması ya da Asistan token'ı gerekmez.
 */
export async function postAssistantOperationRatingDto(body: Record<string, unknown>): Promise<void> {
  await apiClient.post('/assistant/operation-rating', body);
}
