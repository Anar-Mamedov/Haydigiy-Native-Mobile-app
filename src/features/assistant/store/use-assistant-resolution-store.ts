import { create } from 'zustand';
import type { AssistantBlock, AssistantOperationTopic } from '@/types/assistant.types';
import { operationTargetFromBlocks } from '../utils/assistant-resolution';

/**
 * Çözüm ölçümünün istemci durumu (bellekte). Asistan oturumu gibi bilerek KALICI DEĞİL: uygulama süreci
 * boyunca yaşar ("aynı site gezinmesi"nin uygulamadaki karşılığı). Yalnız rastgele ölçüm kimlikleri, işlem
 * türü ve sipariş no tutulur; kişisel veri yok. Sunucu kimliği müşteri + sipariş + işlem türüyle doğrular.
 */
export type ResolutionAnswerPhase = 'ask' | 'answered' | 'conflict' | 'hidden';
export type RatingPhase = 'none' | 'open' | 'done' | 'conflict' | 'closed' | 'hidden';

export interface ResolutionProgress {
  answer: ResolutionAnswerPhase;
  rating: RatingPhase;
}

interface StoredOperation {
  id: string;
  topic: AssistantOperationTopic;
  orderId: number;
  savedAt: number;
}

/** Sunucu ölçüm kaydını bir gün tutar; daha eski bağlam başlık olarak gönderilmez. */
const OPERATION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_OPERATIONS = 5;
const INITIAL_PROGRESS: ResolutionProgress = { answer: 'ask', rating: 'none' };

interface AssistantResolutionState {
  /** Sohbet kartlarının ilerleyişi (ölçüm kimliği başına); ekran yeniden açılınca soru tekrar sorulmaz. */
  progress: Record<string, ResolutionProgress>;
  /** Asistan'ın yönlendirdiği iade/iptal işlemleri. */
  operations: StoredOperation[];
  /** Puanlanan ya da kapatılan işlem kartları (aynı kart yeniden açılmaz). */
  closedOperationRatings: string[];
  /** Memnuniyet kartının sonuçlandığı Asistan oturumu; yeni oturumda yeniden sorulabilir. */
  ratingDoneSessionId: string | null;
  /** Kimlik başına bir kez giden gösterim olayları (`shown`, `rating_shown`). */
  sentOnce: Record<string, true>;

  updateProgress: (id: string, patch: Partial<ResolutionProgress>) => void;
  rememberOperation: (operation: StoredOperation) => void;
  closeOperationRating: (id: string) => void;
  markRatingDone: (sessionId: string) => void;
  claimOnce: (key: string) => boolean;
  reset: () => void;
}

const EMPTY = {
  progress: {},
  operations: [],
  closedOperationRatings: [],
  ratingDoneSessionId: null,
  sentOnce: {},
};

export const useAssistantResolutionStore = create<AssistantResolutionState>((set, get) => ({
  ...EMPTY,

  updateProgress: (id, patch) =>
    set((state) => ({
      progress: { ...state.progress, [id]: { ...(state.progress[id] ?? INITIAL_PROGRESS), ...patch } },
    })),
  rememberOperation: (operation) =>
    set((state) => ({
      operations: [
        operation,
        ...state.operations.filter(
          (entry) => !(entry.topic === operation.topic && entry.orderId === operation.orderId),
        ),
      ].slice(0, MAX_OPERATIONS),
    })),
  closeOperationRating: (id) =>
    set((state) =>
      state.closedOperationRatings.includes(id)
        ? state
        : { closedOperationRatings: [...state.closedOperationRatings, id] },
    ),
  markRatingDone: (sessionId) => set({ ratingDoneSessionId: sessionId }),
  claimOnce: (key) => {
    if (get().sentOnce[key]) return false;
    set((state) => ({ sentOnce: { ...state.sentOnce, [key]: true } }));
    return true;
  },
  reset: () => set({ ...EMPTY }),
}));

export const selectResolutionProgress =
  (id: string) =>
  (state: AssistantResolutionState): ResolutionProgress =>
    state.progress[id] ?? INITIAL_PROGRESS;

/** `operation` geldiğinde: kimlik, işlem türü ve siparişle birlikte saklanır (sohbette kart açılmaz). */
export function rememberOperationResolution(id: string, blocks: readonly AssistantBlock[], now = Date.now()): void {
  const target = operationTargetFromBlocks(blocks);
  if (target) useAssistantResolutionStore.getState().rememberOperation({ id, ...target, savedAt: now });
}

/** İade/iptal gönderiminde `X-Assistant-Resolution` olarak gidecek kimlik; aynı sipariş + işlem yoksa `null`. */
export function getOperationResolutionId(
  topic: AssistantOperationTopic,
  orderId: number | string,
  now = Date.now(),
): string | null {
  const id = Number(orderId);
  const entry = useAssistantResolutionStore
    .getState()
    .operations.find(
      (operation) =>
        operation.topic === topic && operation.orderId === id && now - operation.savedAt < OPERATION_TTL_MS,
    );
  return entry?.id ?? null;
}

export const isOperationRatingClosed = (id: string): boolean =>
  useAssistantResolutionStore.getState().closedOperationRatings.includes(id);
