import { Spinner, YStack } from 'tamagui';
import { EmptyState } from '@/components/ui';
import { Paragraph } from '@/components/ui/app-paragraph';

type FeedEmptyStateProps = {
  isPending: boolean;
  isError: boolean;
  emptyText: string;
  onRetry: () => void;
};

/** Listede öğe yokken: ilk yükleme, hata (kısa metin + Tekrar Dene, teknik ayrıntı yok) ya da boş liste metni. */
export function FeedEmptyState({ isPending, isError, emptyText, onRetry }: FeedEmptyStateProps) {
  if (isPending) {
    return (
      <YStack alignItems="center" paddingVertical="$8" testID="customer-satisfaction-loading">
        <Spinner color="$brand" size="large" />
      </YStack>
    );
  }

  if (isError) {
    return (
      <YStack padding="$4">
        <EmptyState actionLabel="Tekrar Dene" description="Şu an yüklenemedi. Lütfen biraz sonra tekrar deneyin." onActionPress={onRetry} title="Yüklenemedi" />
      </YStack>
    );
  }

  return (
    <Paragraph color="$color10" fontSize={14} paddingVertical="$8" textAlign="center">
      {emptyText}
    </Paragraph>
  );
}
