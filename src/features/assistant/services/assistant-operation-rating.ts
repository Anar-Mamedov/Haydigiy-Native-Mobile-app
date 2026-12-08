import { isAxiosError } from 'axios';
import { postAssistantOperationRatingDto } from '@/services/assistant-operation-rating.service';
import { useAssistantResolutionStore } from '../store/use-assistant-resolution-store';
import {
  outcomeFromStatus,
  ratingBody,
  type RatingInput,
  type ResolutionOutcome,
} from '../utils/assistant-resolution';

/** İade/iptal sonucundaki memnuniyet kartının gönderimleri (müşteri oturumuyla, sohbet açmadan). */
const resolutionStore = () => useAssistantResolutionStore.getState();

const send = async (body: Record<string, unknown>): Promise<ResolutionOutcome> => {
  try {
    await postAssistantOperationRatingDto(body);
    return 'ok';
  } catch (error) {
    return outcomeFromStatus(isAxiosError(error) ? (error.response?.status ?? 0) : 0);
  }
};

export function notifyOperationRatingShown(id: string): void {
  if (resolutionStore().claimOnce(`operation:rating_shown:${id}`)) void send({ id, action: 'rating_shown' });
}

/** Bağlantı hatasında kart açık kalır ve aynı seçim yeniden gönderilebilir; diğer sonuçlarda kart kapanır. */
export async function rateOperation(id: string, input: RatingInput): Promise<ResolutionOutcome> {
  const outcome = await send(ratingBody(id, input));
  if (outcome !== 'error') resolutionStore().closeOperationRating(id);
  return outcome;
}

export const closeOperationRating = (id: string): void => resolutionStore().closeOperationRating(id);
