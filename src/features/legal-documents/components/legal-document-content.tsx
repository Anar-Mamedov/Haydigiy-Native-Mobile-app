import { Spinner, YStack } from 'tamagui';
import { EmptyState } from '@/components/ui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { MarkdownContent } from '@/components/ui/markdown-content';
import type { LegalDocumentSlug } from '@/types/legal-document.types';
import { useLegalDocumentQuery } from '../api/legal-document.queries';
import { formatLegalUpdatedAt } from '../utils/format-legal-updated-at';

type LegalDocumentContentProps = {
  slug: LegalDocumentSlug;
  /** Kapalı bölümde (Sözleşmeler akordeonu) istek atılmaz */
  enabled?: boolean;
  /** Metin içi bağlantılar web yolunu taşır (`/cerez-politikasi`); ekran uygulama rotasına çevirir */
  onLinkPress?: (url: string) => void;
};

/**
 * Dash'ten güncellenen yasal metin: yükleniyor, hata (tekrar dene) ve metin durumları.
 * Bilgi sayfası, Sözleşmeler ve yorum penceresi aynı bileşeni ve aynı sorguyu kullanır.
 */
export function LegalDocumentContent({ slug, enabled = true, onLinkPress }: LegalDocumentContentProps) {
  const query = useLegalDocumentQuery(slug, enabled);

  if (query.isPending) {
    return (
      <YStack alignItems="center" paddingVertical="$6" testID={`legal-document-${slug}-loading`}>
        <Spinner color="$color10" />
      </YStack>
    );
  }

  if (query.isError) {
    return (
      <EmptyState
        actionLabel="Tekrar dene"
        description="Metin şu anda yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin."
        onActionPress={() => query.refetch()}
        title="Metin yüklenemedi"
      />
    );
  }

  const updatedAt = formatLegalUpdatedAt(query.data.publishedAt);

  return (
    <YStack testID={`legal-document-${slug}`}>
      <MarkdownContent onLinkPress={onLinkPress} smartTypography={false}>
        {query.data.content}
      </MarkdownContent>
      {updatedAt ? (
        <Paragraph color="$color10" fontSize={12}>
          Son güncelleme: {updatedAt}
        </Paragraph>
      ) : null}
    </YStack>
  );
}
