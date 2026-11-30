import { Spinner, YStack } from 'tamagui';
import { AppButton } from '@/components/ui';
import { Paragraph } from '@/components/ui/app-paragraph';

type FeedListFooterProps = {
  isFetchingNextPage: boolean;
  hasNextPageError: boolean;
  onRetry: () => void;
};

/** Sonsuz listenin altı: sonraki sayfa yüklenirken küçük gösterge, sessiz tekrar da başarısızsa "Tekrar Dene". */
export function FeedListFooter({ isFetchingNextPage, hasNextPageError, onRetry }: FeedListFooterProps) {
  if (isFetchingNextPage) {
    return (
      <YStack alignItems="center" paddingVertical="$4" testID="customer-satisfaction-footer-loading">
        <Spinner color="$brand" size="small" />
      </YStack>
    );
  }

  if (hasNextPageError) {
    return (
      <YStack alignItems="center" gap="$3" paddingHorizontal="$4" paddingVertical="$4">
        <Paragraph color="$color10" fontSize={13} textAlign="center">
          Şu an yüklenemedi.
        </Paragraph>
        <AppButton onPress={onRetry} size="$3">
          Tekrar Dene
        </AppButton>
      </YStack>
    );
  }

  return null;
}
