import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import {
  answerResolution,
  finishChatRating,
  isChatRatingDone,
  notifyResolutionShown,
  rateResolution,
} from '../../services/assistant-resolution-flow';
import {
  selectResolutionProgress,
  useAssistantResolutionStore,
} from '../../store/use-assistant-resolution-store';
import type { ResolutionAnswer } from '../../utils/assistant-resolution';
import { RESOLUTION_TEXTS as T } from '../../utils/assistant-resolution-texts';
import { AssistantCard, AssistantChoiceButton, AssistantChoiceText } from '../assistant-surfaces';
import { AssistantRatingCard } from './assistant-rating-card';
import type { RatingFinish } from './use-assistant-rating-form';

const ANSWERS: readonly ResolutionAnswer[] = ['yes', 'no'];

/**
 * `resolution.kind === 'question'`: cevabın altında "Sorunun çözüldü mü?" (Evet / Hayır). Seçim kabul edilince
 * (204) Asistan oturumunda henüz sorulmadıysa memnuniyet kartı açılır. Bağlantı hatasında düğmeler etkin
 * kalır, aynı seçim yeniden gönderilebilir. İlerleme store'da tutulur: ekran kapanıp açılınca tekrar sorulmaz.
 */
export function AssistantResolutionQuestion({ resolutionId }: { resolutionId: string }) {
  const progress = useAssistantResolutionStore(selectResolutionProgress(resolutionId));
  const update = useAssistantResolutionStore((state) => state.updateProgress);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const asking = progress.answer === 'ask';

  useEffect(() => {
    if (asking) notifyResolutionShown(resolutionId, 'shown');
  }, [asking, resolutionId]);

  const choose = async (answer: ResolutionAnswer) => {
    if (sending) return;
    setSending(true);
    setFailed(false);
    const outcome = await answerResolution(resolutionId, answer);
    setSending(false);
    if (outcome === 'error') {
      setFailed(true);
      return;
    }
    if (outcome === 'gone') {
      update(resolutionId, { answer: 'hidden' });
      return;
    }
    const rating = outcome === 'ok' && !isChatRatingDone() ? 'open' : 'none';
    update(resolutionId, { answer: outcome === 'ok' ? 'answered' : 'conflict', rating });
    AccessibilityInfo.announceForAccessibility(outcome === 'ok' ? T.answerThanks : T.answerConflict);
  };

  const finishRating = (finish: RatingFinish) => {
    if (finish === 'closed') finishChatRating();
    update(resolutionId, { rating: finish });
  };

  if (progress.answer === 'hidden') return null;

  if (!asking) {
    const { rating } = progress;
    return (
      <YStack gap="$2.5" testID="assistant-resolution-answered">
        <Paragraph color="$color11" fontSize={13} fontWeight="700">
          {progress.answer === 'answered' ? T.answerThanks : T.answerConflict}
        </Paragraph>
        {rating !== 'none' && rating !== 'hidden' ? (
          <AssistantRatingCard
            onFinish={finishRating}
            onShown={() => notifyResolutionShown(resolutionId, 'rating_shown')}
            onSubmit={(input) => rateResolution(resolutionId, input)}
            phase={rating}
          />
        ) : null}
      </YStack>
    );
  }

  return (
    <AssistantCard accessibilityLabel={T.question} gap="$3" testID="assistant-resolution-question">
      <Paragraph accessibilityRole="header" color="$color" fontSize={14} fontWeight="800">
        {T.question}
      </Paragraph>
      <XStack gap="$2">
        {ANSWERS.map((answer) => (
          <AssistantChoiceButton
            accessibilityLabel={answer === 'yes' ? T.yes : T.no}
            accessibilityRole="button"
            accessibilityState={{ busy: sending }}
            flex={1}
            key={answer}
            onPress={() => void choose(answer)}
            opacity={sending ? 0.6 : 1}
            testID={`assistant-resolution-${answer}`}
          >
            <AssistantChoiceText>{answer === 'yes' ? T.yes : T.no}</AssistantChoiceText>
          </AssistantChoiceButton>
        ))}
      </XStack>
      {failed ? (
        <Paragraph accessibilityLiveRegion="assertive" color="$red10" fontSize={13} fontWeight="700" testID="assistant-resolution-error">
          {T.sendFailed}
        </Paragraph>
      ) : null}
    </AssistantCard>
  );
}
