import { useCallback, useMemo, useState } from 'react';
import { FlashList, type ViewToken } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';
import type { InstagramFeedFilter } from '@/services/customer-satisfaction.service';
import { useInstagramFeedQuery } from '../api/customer-satisfaction.queries';
import { useCustomerSatisfactionNavigation } from '../hooks/use-customer-satisfaction-navigation';
import { useMotionAllowed } from '../hooks/use-motion-allowed';
import type { InstagramPost } from '../types/customer-satisfaction.types';
import { uniqueFeedItems } from '../utils/feed-items';
import { FeedEmptyState } from './feed-empty-state';
import { FeedListFooter } from './feed-list-footer';
import { InstagramFilterTabs } from './instagram-filter-tabs';
import { InstagramProfileHeader } from './instagram-profile-header';
import { InstagramTile } from './instagram-tile';

const COLUMNS = 3;
/** Kartlar arası ince aralık (Instagram profilindeki gibi ~2 px). */
const CELL_PADDING = 1;
const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 40 };

/**
 * Instagram sekmesi (brif §1.3–1.4): profil başlığı, Gönderiler/Reels, 3 sütunlu ızgara ve imleçle sonsuz kaydırma.
 * Çoklu gönderiler yalnız ekranda görünürken döner (görünürlük listeden izlenir). Görseli yüklenemeyen kart çıkarılır.
 */
export function InstagramFeedView() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<InstagramFeedFilter>('all');
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(() => new Set());
  const [visibleIds, setVisibleIds] = useState<ReadonlySet<string>>(() => new Set());
  const profileQuery = useInstagramFeedQuery('all');
  const query = useInstagramFeedQuery(filter);
  const motionAllowed = useMotionAllowed();
  const { openInstagramPost } = useCustomerSatisfactionNavigation();

  const items = useMemo(() => uniqueFeedItems(query.data?.pages, hiddenIds), [query.data?.pages, hiddenIds]);
  const profile = profileQuery.data?.pages[0]?.profile ?? null;

  const hidePost = useCallback((postId: string) => setHiddenIds((current) => new Set(current).add(postId)), []);
  const handleViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ViewToken<InstagramPost>[] }) => {
    setVisibleIds(new Set(viewableItems.map((token) => token.item?.id).filter((id): id is string => Boolean(id))));
  }, []);

  const loadMore = () => {
    if (query.hasNextPage && !query.isFetchingNextPage && !query.isFetchNextPageError) void query.fetchNextPage();
  };

  return (
    <FlashList
      ListEmptyComponent={
        <FeedEmptyState
          emptyText={filter === 'reels' ? 'Henüz Reels yok.' : 'Henüz paylaşım yok.'}
          isError={query.isError}
          isPending={query.isPending}
          onRetry={() => void query.refetch()}
        />
      }
      ListFooterComponent={
        <FeedListFooter
          hasNextPageError={query.isFetchNextPageError}
          isFetchingNextPage={query.isFetchingNextPage}
          onRetry={() => void query.fetchNextPage()}
        />
      }
      ListHeaderComponent={
        <YStack>
          {profile ? <InstagramProfileHeader profile={profile} /> : null}
          <InstagramFilterTabs onChange={setFilter} value={filter} />
        </YStack>
      }
      contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
      data={items}
      extraData={{ motionAllowed, visibleIds }}
      keyExtractor={(post) => post.id}
      numColumns={COLUMNS}
      onEndReached={loadMore}
      onEndReachedThreshold={1}
      onRefresh={() => void query.refetch()}
      onViewableItemsChanged={handleViewableItemsChanged}
      refreshing={query.isRefetching && !query.isFetchingNextPage}
      renderItem={({ item, index }) => (
        <YStack padding={CELL_PADDING} width="100%">
          <InstagramTile
            animate={motionAllowed && visibleIds.has(item.id)}
            key={item.id}
            onImageError={hidePost}
            onPress={openInstagramPost}
            position={index}
            post={item}
          />
        </YStack>
      )}
      showsVerticalScrollIndicator={false}
      testID="instagram-feed-list"
      viewabilityConfig={VIEWABILITY_CONFIG}
    />
  );
}
