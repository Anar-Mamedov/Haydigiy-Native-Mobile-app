import { useCallback, useState } from 'react';
import { RATING_COMMENT_MAX, type RatingInput, type ResolutionOutcome } from '../../utils/assistant-resolution';

export type RatingFinish = 'done' | 'conflict' | 'closed' | 'hidden';

const FINISH_BY_OUTCOME: Record<Exclude<ResolutionOutcome, 'error'>, RatingFinish> = {
  ok: 'done',
  conflict: 'conflict',
  gone: 'hidden',
};

/**
 * Memnuniyet formunun durumu: puan zorunlu, yorum isteğe bağlı (≤200). Bağlantı hatasında seçim ve yorum
 * korunur, aynı değerlendirme yeniden gönderilebilir; diğer sonuçlar kartı bitirir.
 */
export function useAssistantRatingForm(
  submit: (input: RatingInput) => Promise<ResolutionOutcome>,
  onFinish: (finish: RatingFinish) => void,
) {
  const [stars, setStarsState] = useState(0);
  const [comment, setCommentState] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [missingStars, setMissingStars] = useState(false);

  const setStars = useCallback((value: number) => {
    setStarsState(value);
    setMissingStars(false);
  }, []);

  const setComment = useCallback((value: string) => setCommentState(value.slice(0, RATING_COMMENT_MAX)), []);

  const handleSubmit = async () => {
    if (sending) return;
    if (stars < 1) {
      setMissingStars(true);
      return;
    }
    setSending(true);
    setFailed(false);
    const outcome = await submit({ stars, comment });
    setSending(false);
    if (outcome === 'error') {
      setFailed(true);
      return;
    }
    onFinish(FINISH_BY_OUTCOME[outcome]);
  };

  return { stars, setStars, comment, setComment, sending, failed, missingStars, handleSubmit };
}
