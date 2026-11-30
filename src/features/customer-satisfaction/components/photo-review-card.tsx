import { Image } from 'expo-image';
import { XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { PHOTO_OVERLAY_TEXT_COLOR, PHOTO_OVERLAY_TEXT_SHADOW, PHOTO_REVIEW_STAR_COLOR } from '@/lib/theme/colors';
import type { CustomerReview } from '../types/customer-satisfaction.types';

type PhotoReviewCardProps = {
  review: CustomerReview;
  onPress: (review: CustomerReview) => void;
  onImageError?: (reviewId: number) => void;
  /** Ana sayfa şeridindeki küçük kart: yazılar küçülür, maskeli isim gösterilmez. */
  compact?: boolean;
};

const IMAGE_STYLE = { height: '100%', width: '100%' } as const;
const PRODUCT_IMAGE_SIZE = 36;
// Koyu şerit/degrade yok: okunurluk yalnız yazı gölgesiyle (brif §1.6 uygulama eşdeğeri).
const TEXT_SHADOW = {
  textShadowColor: PHOTO_OVERLAY_TEXT_SHADOW,
  textShadowOffset: { height: 1, width: 0 },
  textShadowRadius: 3,
} as const;

function Stars({ rating, compact }: { rating: number; compact: boolean }) {
  return (
    <Paragraph
      accessibilityLabel={`5 üzerinden ${rating} yıldız`}
      color={PHOTO_REVIEW_STAR_COLOR}
      fontSize={compact ? 12 : 14}
      letterSpacing={1}
      {...TEXT_SHADOW}
    >
      {'★'.repeat(rating)}
      <Paragraph color={PHOTO_REVIEW_STAR_COLOR} fontSize={compact ? 12 : 14} opacity={0.6}>
        {'☆'.repeat(5 - rating)}
      </Paragraph>
    </Paragraph>
  );
}

/**
 * Fotoğraflı müşteri yorumu kartı (Müşteri Memnuniyeti ekranı ve ana sayfa "Popüler Yorumlar" şeridi): fotoğrafın
 * altında, fotoğrafın üstünde yıldızlar ve en çok 2 satır yorum; altta küçük ürün görseli ve adı. Kartın tamamı tek
 * dokunma alanıdır ve ürün ekranını açar.
 */
export function PhotoReviewCard({ review, onPress, onImageError, compact = false }: PhotoReviewCardProps) {
  return (
    <YStack
      accessibilityLabel={`${review.product.name} ürün sayfasına git`}
      accessibilityRole="link"
      backgroundColor="$background"
      borderColor="$borderColor"
      borderRadius={12}
      borderWidth={1}
      onPress={() => onPress(review)}
      overflow="hidden"
      pressStyle={{ opacity: 0.85 }}
      testID={`photo-review-card-${review.id}`}
      width="100%"
    >
      <YStack aspectRatio={3 / 4} backgroundColor="$color3" width="100%">
        <Image
          accessibilityIgnoresInvertColors
          contentFit="cover"
          onError={() => onImageError?.(review.id)}
          recyclingKey={String(review.id)}
          source={{ uri: review.imageUrl }}
          style={IMAGE_STYLE}
          transition={150}
        />
        <YStack bottom={0} gap={2} left={0} paddingBottom={8} paddingHorizontal={compact ? 8 : 10} position="absolute" right={0}>
          <Stars compact={compact} rating={review.rating} />
          {review.comment ? (
            <Paragraph color={PHOTO_OVERLAY_TEXT_COLOR} fontSize={compact ? 12 : 13} lineHeight={compact ? 16 : 18} numberOfLines={2} {...TEXT_SHADOW}>
              {review.comment}
            </Paragraph>
          ) : null}
          {review.reviewer && !compact ? (
            <Paragraph color={PHOTO_OVERLAY_TEXT_COLOR} fontSize={12} opacity={0.9} {...TEXT_SHADOW}>
              {review.reviewer}
            </Paragraph>
          ) : null}
        </YStack>
      </YStack>
      <XStack alignItems="center" gap={8} padding={8}>
        <YStack backgroundColor="$color3" borderRadius={6} height={PRODUCT_IMAGE_SIZE} overflow="hidden" width={PRODUCT_IMAGE_SIZE}>
          {review.product.imageUrl ? (
            <Image accessibilityIgnoresInvertColors contentFit="cover" source={{ uri: review.product.imageUrl }} style={IMAGE_STYLE} />
          ) : null}
        </YStack>
        <Paragraph color="$color" flex={1} fontSize={compact ? 11 : 12} fontWeight="600" lineHeight={compact ? 14 : 16} numberOfLines={2}>
          {review.product.name}
        </Paragraph>
      </XStack>
    </YStack>
  );
}
