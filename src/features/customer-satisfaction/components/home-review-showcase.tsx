import { useCallback, useMemo, useState } from 'react';
import { mapReviewShowcase } from '../api/customer-satisfaction.mapper';
import { useCustomerSatisfactionNavigation } from '../hooks/use-customer-satisfaction-navigation';
import type { CustomerReview } from '../types/customer-satisfaction.types';
import { PhotoReviewCard } from './photo-review-card';
import { ShowcaseStrip } from './showcase-strip';

type HomeReviewShowcaseProps = {
  content: unknown;
  width: number;
};

/**
 * Tasarım sihirbazındaki "Yorum Vitrini" (`review_showcase`, varsayılan başlık "📸 Popüler Yorumlar"). Kartlar
 * Müşteri Memnuniyeti ekranındaki yorum kartının küçüğüdür. Yorum yoksa bölüm başlığıyla birlikte hiç çizilmez.
 */
export function HomeReviewShowcase({ content, width }: HomeReviewShowcaseProps) {
  const showcase = useMemo(() => mapReviewShowcase(content), [content]);
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<number>>(() => new Set());
  const { openReviewProduct, openSatisfactionPage } = useCustomerSatisfactionNavigation();
  const reviews = useMemo(() => showcase.reviews.filter((review) => !hiddenIds.has(review.id)), [showcase.reviews, hiddenIds]);
  const hideReview = useCallback((reviewId: number) => setHiddenIds((current) => new Set(current).add(reviewId)), []);
  const renderCard = useCallback(
    (review: CustomerReview) => <PhotoReviewCard compact onImageError={hideReview} onPress={openReviewProduct} review={review} />,
    [hideReview, openReviewProduct],
  );

  if (reviews.length === 0) return null;

  return (
    <ShowcaseStrip
      data={reviews}
      header={showcase}
      keyExtractor={(review) => String(review.id)}
      onSeeAll={() => openSatisfactionPage('reviews')}
      renderCard={renderCard}
      testID="home-review-showcase"
      width={width}
    />
  );
}
