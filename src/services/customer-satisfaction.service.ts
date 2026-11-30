import { isAxiosError } from 'axios';
import { apiClient } from '@/lib/axios';

/**
 * Müşteri Memnuniyeti uçları (connect, herkese açık; backend "Müşteri Memnuniyeti Front Brifi" v1.2):
 *  - `GET /customer-satisfaction/instagram?limit&filter&cursor` — Instagram vitrini (en yeni 1.000 gönderi).
 *  - `GET /customer-satisfaction/reviews?limit&cursor` — panelde seçilmiş fotoğraflı müşteri yorumları.
 * Oturum token'ı gönderilmez. Bölüm panelde kapalıysa uç `503 { error: "disabled" }` döner; bu bir hata değil,
 * "bu sekme yok" bilgisidir ve `null` ile bildirilir. Diğer hatalar (429, feed_unavailable, ağ) fırlatılır.
 */

export const CUSTOMER_SATISFACTION_LIMITS = [12, 24, 48] as const;
export type CustomerSatisfactionLimit = (typeof CUSTOMER_SATISFACTION_LIMITS)[number];
export type InstagramFeedFilter = 'all' | 'reels';

export interface InstagramMediaDto {
  type?: string | null;
  image_url?: string | null;
  video_url?: string | null;
  alt_text?: string | null;
}

export interface InstagramPostDto {
  id?: string | number | null;
  type?: string | null;
  is_reel?: boolean | null;
  caption?: string | null;
  image_url?: string | null;
  video_url?: string | null;
  video_playable?: boolean | null;
  permalink?: string | null;
  posted_at?: string | null;
  like_count?: number | null;
  comments_count?: number | null;
  media?: InstagramMediaDto[] | null;
}

export interface InstagramProfileDto {
  username?: string | null;
  name?: string | null;
  avatar_url?: string | null;
  media_count?: number | null;
  followers_count?: number | null;
  follows_count?: number | null;
  biography?: string | null;
  website?: string | null;
  profile_url?: string | null;
}

export interface InstagramFeedDto {
  items?: InstagramPostDto[] | null;
  next_cursor?: string | null;
  synced_at?: string | null;
  profile?: InstagramProfileDto | null;
}

export interface ReviewProductDto {
  name?: string | null;
  slug?: string | null;
  image?: string | null;
  url?: string | null;
}

export interface ReviewGalleryItemDto {
  id?: number | null;
  rating?: number | null;
  comment?: string | null;
  image_url?: string | null;
  thumbnail_url?: string | null;
  reviewer?: string | null;
  reviewed_at?: string | null;
  product?: ReviewProductDto | null;
}

export interface ReviewGalleryDto {
  items?: ReviewGalleryItemDto[] | null;
  next_cursor?: string | null;
}

interface Envelope<T> {
  success?: boolean;
  data?: T | null;
  error?: string;
}

function isDisabledError(error: unknown): boolean {
  return (
    isAxiosError(error) &&
    error.response?.status === 503 &&
    (error.response.data as Envelope<unknown> | undefined)?.error === 'disabled'
  );
}

async function getFeed<T extends object>(url: string, params: Record<string, string | number | undefined>): Promise<T | null> {
  try {
    const response = await apiClient.get<Envelope<T>>(url, { params, skipAuth: true });
    return response.data?.data ?? ({} as T);
  } catch (error) {
    if (isDisabledError(error)) return null;
    throw error;
  }
}

/** Instagram vitrininin bir sayfası; bölüm panelde kapalıysa `null`. */
export function getInstagramFeedDto(params: {
  filter: InstagramFeedFilter;
  cursor?: string | null;
  limit?: CustomerSatisfactionLimit;
}): Promise<InstagramFeedDto | null> {
  return getFeed<InstagramFeedDto>('/customer-satisfaction/instagram', {
    cursor: params.cursor ?? undefined,
    filter: params.filter,
    limit: params.limit ?? 48,
  });
}

/** Fotoğraflı müşteri yorumlarının bir sayfası (sıra paneldedir); bölüm kapalıysa `null`. */
export function getReviewGalleryDto(params: {
  cursor?: string | null;
  limit?: CustomerSatisfactionLimit;
}): Promise<ReviewGalleryDto | null> {
  return getFeed<ReviewGalleryDto>('/customer-satisfaction/reviews', {
    cursor: params.cursor ?? undefined,
    limit: params.limit ?? 24,
  });
}
