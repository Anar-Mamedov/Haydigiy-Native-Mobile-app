import { useCallback, useMemo, useState } from 'react';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import { useReviewGalleryQuery } from '../api/customer-satisfaction.queries';
import { useCustomerSatisfactionNavigation } from '../hooks/use-customer-satisfaction-navigation';
import { uniqueFeedItems } from '../utils/feed-items';
import { FeedEmptyState } from './feed-empty-state';
import { FeedListFooter } from './feed-list-footer';
import { PhotoReviewCard } from './photo-review-card';

const COLUMNS = 2;
/** İki kart arası 10 px, ekran kenarına 12 px. */
const CELL_PADDING = 5;
const LIST_PADDING_HORIZONTAL = 7;

/** Müşteri Yorumları sekmesi (brif §1.5–1.6): 2 sütun, sıra paneldeki sıradır, karta dokununca ürün ekranı açılır. */
export function ReviewGalleryView() {
  const insets = useSafeAreaInsets();
  const query = useReviewGalleryQuery();
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(() => new Set());
  const { openReviewProduct } = useCustomerSatisfactionNavigation();
  const items = useMemo(() => uniqueFeedItems(query.data?.pages, hiddenIds), [query.data?.pages, hiddenIds]);
  const hideReview = useCallback((reviewId: number) => setHiddenIds((current) => new Set(current).add(String(reviewId))), []);

  const loadMore = () => {
    if (query.hasNextPage && !query.isFetchingNextPage && !query.isFetchNextPageError) void query.fetchNextPage();
  };

  return (
    <FlashList
      ListEmptyComponent={
        <FeedEmptyState emptyText="Henüz yorum yok." isError={query.isError} isPending={query.isPending} onRetry={() => void query.refetch()} />
      }
      ListFooterComponent={
        <FeedListFooter
          hasNextPageError={query.isFetchNextPageError}
          isFetchingNextPage={query.isFetchingNextPage}
          onRetry={() => void query.fetchNextPage()}
        />
      }
      contentContainerStyle={{ paddingBottom: insets.bottom + 16, paddingHorizontal: LIST_PADDING_HORIZONTAL, paddingTop: 8 }}
      data={items}
      keyExtractor={(review) => String(review.id)}
      numColumns={COLUMNS}
      onEndReached={loadMore}
      onEndReachedThreshold={1}
      onRefresh={() => void query.refetch()}
      refreshing={query.isRefetching && !query.isFetchingNextPage}
      renderItem={({ item }) => (
        <YStack padding={CELL_PADDING} width="100%">
          <PhotoReviewCard onImageError={hideReview} onPress={openReviewProduct} review={item} />
        </YStack>
      )}
      showsVerticalScrollIndicator={false}
      testID="review-gallery-list"
    />
  );
}
