import { useEffect, useId, useRef } from 'react';
import { AccessibilityInfo } from 'react-native';
import { XStack, YStack } from 'tamagui';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { Paragraph } from '@/components/ui/app-paragraph';
import { IconButton } from '@/components/ui/icon-button';
import { X } from '@/components/ui/icons';
import { StarRatingInput } from '@/components/ui/star-rating-input';
import { RATING_COMMENT_MAX, type RatingInput, type ResolutionOutcome } from '../../utils/assistant-resolution';
import { RESOLUTION_TEXTS as T, starLabel } from '../../utils/assistant-resolution-texts';
import { AssistantCard } from '../assistant-surfaces';
import { useAssistantRatingForm, type RatingFinish } from './use-assistant-rating-form';

export type RatingCardPhase = 'open' | 'done' | 'conflict' | 'closed';

type AssistantRatingCardProps = {
  /** Sonuçlanan kartın durumu üst bileşende saklanır (sohbet: store, işlem sonucu: yerel durum). */
  phase: RatingCardPhase;
  onShown: () => void;
  onSubmit: (input: RatingInput) => Promise<ResolutionOutcome>;
  onFinish: (finish: RatingFinish) => void;
  testID?: string;
};

const STATUS_TEXT: Record<Exclude<RatingCardPhase, 'open'>, string> = {
  done: T.ratingThanks,
  conflict: T.ratingConflict,
  closed: T.closed,
};

/**
 * "Haydi Asistan’dan memnun kaldınız mı?": 1–5 yıldız (paylaşılan `StarRatingInput`) + isteğe bağlı yorum.
 * Sohbette ve iade/iptal sonucunda aynı kart kullanılır; yalnız gönderim (`onSubmit`) değişir. Bitince yerine
 * durum satırı çizilir ve ekran okuyucuya duyurulur; kapatılan kartın yerinde hiçbir şey kalmaz.
 */
export function AssistantRatingCard({ phase, onShown, onSubmit, onFinish, testID = 'assistant-rating-card' }: AssistantRatingCardProps) {
  // Alan kimliği kart başına benzersiz (sohbette birden çok kart ya da yeniden bağlanma olabilir).
  const fieldId = useId();
  const finishedHere = useRef(false);
  const finish = (value: RatingFinish) => {
    finishedHere.current = true;
    onFinish(value);
  };
  const form = useAssistantRatingForm(onSubmit, finish);
  const onShownRef = useRef(onShown);
  const statusText = phase === 'open' ? null : STATUS_TEXT[phase];

  useEffect(() => {
    onShownRef.current = onShown;
  }, [onShown]);

  // Gösterim kart açıldığında bir kez bildirilir; tekrarı `claimOnce` ile de engellenir.
  useEffect(() => {
    if (phase === 'open') onShownRef.current();
  }, [phase]);

  useEffect(() => {
    if (statusText && finishedHere.current) AccessibilityInfo.announceForAccessibility(statusText);
  }, [statusText]);

  if (statusText !== null) {
    if (phase === 'closed') return null;
    return (
      <Paragraph accessibilityLiveRegion="polite" color="$green10" fontSize={13} fontWeight="700" testID={`${testID}-status`}>
        {statusText}
      </Paragraph>
    );
  }

  const shownStars = form.stars > 0 ? T.starLabels[form.stars - 1] : '';

  return (
    <AssistantCard gap="$2.5" testID={testID}>
      <XStack alignItems="flex-start" gap="$2" justifyContent="space-between">
        <Paragraph accessibilityRole="header" color="$color" flex={1} fontSize={14} fontWeight="800" paddingTop="$2.5">
          {T.ratingTitle}
        </Paragraph>
        <IconButton accessibilityLabel={T.close} onPress={() => finish('closed')} testID={`${testID}-close`}>
          <X color="$color10" size={20} />
        </IconButton>
      </XStack>
      <XStack alignItems="center" flexWrap="wrap" gap="$2">
        <StarRatingInput
          accessibilityLabel={T.ratingTitle}
          getStarLabel={(value) => starLabel(value)}
          onChange={form.setStars}
          testID={`${testID}-stars`}
          value={form.stars}
        />
        {shownStars ? (
          <Paragraph accessibilityElementsHidden color="$color11" fontSize={13} fontWeight="700" importantForAccessibility="no">
            {shownStars}
          </Paragraph>
        ) : null}
      </XStack>
      {form.missingStars ? (
        <Paragraph accessibilityLiveRegion="assertive" color="$red10" fontSize={12} fontWeight="700" testID={`${testID}-stars-error`}>
          {T.chooseStars}
        </Paragraph>
      ) : null}
      <AppInput
        autoCapitalize="sentences"
        helperText={`${form.comment.length}/${RATING_COMMENT_MAX}`}
        id={`${fieldId}-comment`}
        label={T.commentLabel}
        maxLength={RATING_COMMENT_MAX}
        minHeight={88}
        multiline
        name={`${testID}-comment`}
        onChangeText={form.setComment}
        placeholder={T.commentPlaceholder}
        testID={`${testID}-comment`}
        textAlignVertical="top"
        value={form.comment}
      />
      {form.failed ? (
        <YStack testID={`${testID}-error`}>
          <Paragraph accessibilityLiveRegion="assertive" color="$red10" fontSize={13} fontWeight="700">
            {T.sendFailed}
          </Paragraph>
        </YStack>
      ) : null}
      <AppButton
        accessibilityState={{ busy: form.sending }}
        backgroundColor="$brand"
        borderColor="transparent"
        color="white"
        onPress={form.sending ? undefined : () => void form.handleSubmit()}
        opacity={form.sending ? 0.7 : 1}
        testID={`${testID}-submit`}
      >
        {form.sending ? T.sending : T.submit}
      </AppButton>
    </AssistantCard>
  );
}
