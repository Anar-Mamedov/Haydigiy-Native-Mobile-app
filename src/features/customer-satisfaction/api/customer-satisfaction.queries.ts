import { useInfiniteQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import {
  getInstagramFeedDto,
  getReviewGalleryDto,
  type InstagramFeedFilter,
} from '@/services/customer-satisfaction.service';
import type { FeedPage } from '../types/customer-satisfaction.types';
import { customerSatisfactionKeys } from './customer-satisfaction.keys';
import { mapInstagramFeedPage, mapReviewGalleryPage } from './customer-satisfaction.mapper';

/**
 * Instagram görsel adresleri süreli (görsel ~4 gün, video ~1,5 gün) ve panel değişikliği ~10 sn'de yansıyor;
 * front adresleri uzun süre saklamamalı (brif §1.2, §3). Ekran yeniden açılınca en çok 2 dk'lık liste kullanılır.
 */
const FEED_STALE_TIME = 2 * 60_000;
const RATE_LIMIT_RETRY_DELAY = 3_000;

/** Sessizce bir kez daha denenir; 429'da birkaç saniye beklenir (brif §1.4). */
const feedRetryDelay = (_attempt: number, error: unknown) =>
  isAxiosError(error) && error.response?.status === 429 ? RATE_LIMIT_RETRY_DELAY : 1_000;

const nextCursorOf = <T,>(lastPage: FeedPage<T>) => lastPage.nextCursor ?? undefined;

/** Instagram vitrini (`filter`: Gönderiler / Reels), 48'er gönderi, imleçle sonsuz kaydırma. */
export function useInstagramFeedQuery(filter: InstagramFeedFilter) {
  return useInfiniteQuery({
    getNextPageParam: nextCursorOf,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => mapInstagramFeedPage(await getInstagramFeedDto({ cursor: pageParam, filter, limit: 48 })),
    queryKey: customerSatisfactionKeys.instagram(filter),
    retry: 1,
    retryDelay: feedRetryDelay,
    staleTime: FEED_STALE_TIME,
  });
}

/** Fotoğraflı müşteri yorumları, panelin belirlediği sırayla, 24'er yorum. */
export function useReviewGalleryQuery() {
  return useInfiniteQuery({
    getNextPageParam: nextCursorOf,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => mapReviewGalleryPage(await getReviewGalleryDto({ cursor: pageParam, limit: 24 })),
    queryKey: customerSatisfactionKeys.reviews(),
    retry: 1,
    retryDelay: feedRetryDelay,
    staleTime: FEED_STALE_TIME,
  });
}
