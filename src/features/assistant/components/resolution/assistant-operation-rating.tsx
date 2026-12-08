import { useState } from 'react';
import {
  closeOperationRating,
  notifyOperationRatingShown,
  rateOperation,
} from '../../services/assistant-operation-rating';
import { isOperationRatingClosed } from '../../store/use-assistant-resolution-store';
import { AssistantRatingCard, type RatingCardPhase } from './assistant-rating-card';
import type { RatingFinish } from './use-assistant-rating-form';

function OperationRatingCard({ resolutionId }: { resolutionId: string }) {
  // Kapatılan ya da sonuçlanan kart aynı Asistan oturumunda (uygulama sürecinde) yeniden açılmaz.
  const [phase, setPhase] = useState<RatingCardPhase | 'hidden'>(() =>
    isOperationRatingClosed(resolutionId) ? 'hidden' : 'open',
  );

  const finish = (value: RatingFinish) => {
    if (value === 'closed') closeOperationRating(resolutionId);
    setPhase(value);
  };

  if (phase === 'hidden') return null;

  return (
    <AssistantRatingCard
      onFinish={finish}
      onShown={() => notifyOperationRatingShown(resolutionId)}
      onSubmit={(input) => rateOperation(resolutionId, input)}
      phase={phase}
      testID="assistant-operation-rating"
    />
  );
}

/**
 * İade/iptal sonucunun hemen altındaki memnuniyet kartı. Yalnız işlem API'si `assistant_resolution`
 * döndürdüyse (Asistan'dan gelinen işlem) çizilir; standart işlemde hiçbir şey göstermez.
 */
export function AssistantOperationRating({ resolutionId }: { resolutionId: string | null }) {
  return resolutionId ? <OperationRatingCard key={resolutionId} resolutionId={resolutionId} /> : null;
}
