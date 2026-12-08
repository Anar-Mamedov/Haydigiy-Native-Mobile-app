import { AssistantApiError, postAssistantResolutionDto } from '@/services/assistant.service';
import { getActiveAssistantSession } from '../store/use-assistant-store';
import { useAssistantResolutionStore } from '../store/use-assistant-resolution-store';
import {
  outcomeFromStatus,
  ratingBody,
  type RatingInput,
  type ResolutionAnswer,
  type ResolutionOutcome,
} from '../utils/assistant-resolution';

/**
 * Sohbet içi çözüm ölçümü (`POST /assistant/resolution`, mevcut `X-Assistant-Token` ile).
 * Gösterim olayları sessizdir; seçim ve değerlendirme sonucu kartın ne göstereceğini belirler.
 */
const resolutionStore = () => useAssistantResolutionStore.getState();

const send = async (body: Record<string, unknown>): Promise<ResolutionOutcome> => {
  const token = getActiveAssistantSession()?.token;
  if (!token) return 'gone';
  try {
    await postAssistantResolutionDto(token, body);
    return 'ok';
  } catch (error) {
    return outcomeFromStatus(error instanceof AssistantApiError ? error.status : 0);
  }
};

/** Kart ekrana gelince: `shown` ya da `rating_shown`, kimlik başına bir kez. */
export function notifyResolutionShown(id: string, action: 'shown' | 'rating_shown'): void {
  if (resolutionStore().claimOnce(`chat:${action}:${id}`)) void send({ id, action });
}

export const answerResolution = (id: string, answer: ResolutionAnswer): Promise<ResolutionOutcome> =>
  send({ id, action: answer });

/** Memnuniyet kartı Asistan oturumunda bir kez sorulur: puanlanınca, "daha önce" denince ya da kapatılınca biter. */
export function isChatRatingDone(): boolean {
  const sessionId = getActiveAssistantSession()?.sessionId;
  return !!sessionId && resolutionStore().ratingDoneSessionId === sessionId;
}

export function finishChatRating(): void {
  const sessionId = getActiveAssistantSession()?.sessionId;
  if (sessionId) resolutionStore().markRatingDone(sessionId);
}

export async function rateResolution(id: string, input: RatingInput): Promise<ResolutionOutcome> {
  const outcome = await send(ratingBody(id, input));
  if (outcome === 'ok' || outcome === 'conflict') finishChatRating();
  return outcome;
}
