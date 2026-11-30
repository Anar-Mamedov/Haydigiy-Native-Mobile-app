import type {
  InstagramFeedDto,
  InstagramMediaDto,
  InstagramPostDto,
  InstagramProfileDto,
  ReviewGalleryDto,
  ReviewGalleryItemDto,
  ReviewProductDto,
} from '@/services/customer-satisfaction.service';
import type {
  CustomerReview,
  InstagramFeedPage,
  InstagramFrame,
  InstagramPost,
  InstagramPostType,
  InstagramProfile,
  InstagramShowcase,
  ReviewGalleryPage,
  ReviewProduct,
  ReviewShowcase,
  ShowcaseHeader,
  ShowcaseTitleIcon,
} from '../types/customer-satisfaction.types';

/**
 * Connect yanıtları → alan modeli. Kural (brif §0, §6): gelen veri neyse o gösterilir; gelmeyen alan `null`
 * kalır ve ekranda hiç çizilmez. Görsel, video ve dış bağlantılar yalnız https adresle kabul edilir; kapağı ya da
 * bağlantısı olmayan gönderi, fotoğrafı ya da ürünü olmayan yorum listeden düşer.
 */

type JsonRecord = Record<string, unknown>;

const TITLE_ICONS: readonly ShowcaseTitleIcon[] = ['none', 'instagram', 'star', 'camera', 'heart', 'chat'];
const AUTOPLAY_DELAY_MIN = 2000;
const AUTOPLAY_DELAY_MAX = 10000;
const AUTOPLAY_DELAY_DEFAULT = 4000;
const TITLE_MAX_LENGTH = 60;

const asRecord = (value: unknown): JsonRecord | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as JsonRecord) : null;

const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

function asText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

const asCount = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.trunc(value) : null;

export function asHttpsUrl(value: unknown): string | null {
  const text = asText(value);
  return text && /^https:\/\/[^\s"'<>]+$/i.test(text) ? text : null;
}

/** Profildeki web sitesi http de olabilir; başka şema asla bağlantı olmaz. */
function asWebUrl(value: unknown): string | null {
  const text = asText(value);
  return text && /^https?:\/\/[^\s"'<>]+$/i.test(text) ? text : null;
}

function asPostId(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return asText(value);
}

const asPostType = (value: unknown): InstagramPostType => (value === 'video' || value === 'carousel' ? value : 'image');

function mapFrames(media: InstagramMediaDto[], type: InstagramPostType, cover: string): InstagramFrame[] {
  if (type === 'carousel') {
    const frames = media
      .map((frame) => {
        const imageUrl = asHttpsUrl(frame?.image_url);
        return imageUrl ? { altText: asText(frame?.alt_text), imageUrl } : null;
      })
      .filter((frame): frame is InstagramFrame => frame !== null);
    if (frames.length > 0) return frames;
  }
  return [{ altText: asText(media[0]?.alt_text), imageUrl: cover }];
}

export function mapInstagramPost(raw: unknown): InstagramPost | null {
  const dto = asRecord(raw) as InstagramPostDto | null;
  const id = asPostId(dto?.id);
  const permalink = asHttpsUrl(dto?.permalink);
  if (!dto || !id || !permalink) return null;

  const media = asArray(dto.media).map((item) => (asRecord(item) ?? {}) as InstagramMediaDto);
  const imageUrl = asHttpsUrl(dto.image_url) ?? asHttpsUrl(media[0]?.image_url);
  if (!imageUrl) return null;

  const type = asPostType(dto.type);
  return {
    commentsCount: asCount(dto.comments_count),
    frames: mapFrames(media, type, imageUrl),
    id,
    imageUrl,
    isReel: dto.is_reel === true,
    likeCount: asCount(dto.like_count),
    permalink,
    type,
  };
}

export function mapInstagramProfile(raw: unknown): InstagramProfile | null {
  const dto = asRecord(raw) as InstagramProfileDto | null;
  const username = asText(dto?.username);
  if (!dto || !username) return null;

  return {
    avatarUrl: asHttpsUrl(dto.avatar_url),
    biography: asText(dto.biography),
    followersCount: asCount(dto.followers_count),
    followsCount: asCount(dto.follows_count),
    mediaCount: asCount(dto.media_count),
    name: asText(dto.name),
    profileUrl: asHttpsUrl(dto.profile_url),
    username,
    website: asWebUrl(dto.website),
  };
}

const mapPosts = (items: unknown): InstagramPost[] =>
  asArray(items)
    .map(mapInstagramPost)
    .filter((post): post is InstagramPost => post !== null);

/** `null` = bölüm panelde kapalı (503 disabled). Bozuk yanıt boş ve bitmiş liste olur. */
export function mapInstagramFeedPage(dto: InstagramFeedDto | null): InstagramFeedPage {
  if (dto === null) return { disabled: true, items: [], nextCursor: null, profile: null };
  return {
    disabled: false,
    items: mapPosts(dto.items),
    nextCursor: asText(dto.next_cursor),
    profile: mapInstagramProfile(dto.profile),
  };
}

function mapReviewProduct(raw: unknown): ReviewProduct | null {
  const dto = asRecord(raw) as ReviewProductDto | null;
  const name = asText(dto?.name);
  if (!dto || !name) return null;
  const slug = asText(dto.slug);
  return {
    imageUrl: asHttpsUrl(dto.image),
    name,
    slug: slug && /^[a-z0-9-]+$/i.test(slug) ? slug : null,
    url: asHttpsUrl(dto.url),
  };
}

export function mapCustomerReview(raw: unknown): CustomerReview | null {
  const dto = asRecord(raw) as ReviewGalleryItemDto | null;
  const id = typeof dto?.id === 'number' && Number.isFinite(dto.id) ? dto.id : null;
  const imageUrl = asHttpsUrl(dto?.image_url);
  const product = mapReviewProduct(dto?.product);
  if (!dto || id === null || !imageUrl || !product) return null;

  const rating =
    typeof dto.rating === 'number' && Number.isFinite(dto.rating) ? Math.min(5, Math.max(1, Math.round(dto.rating))) : 5;
  return { comment: asText(dto.comment), id, imageUrl, product, rating, reviewer: asText(dto.reviewer) };
}

const mapReviews = (items: unknown): CustomerReview[] =>
  asArray(items)
    .map(mapCustomerReview)
    .filter((review): review is CustomerReview => review !== null);

export function mapReviewGalleryPage(dto: ReviewGalleryDto | null): ReviewGalleryPage {
  if (dto === null) return { disabled: true, items: [], nextCursor: null };
  return { disabled: false, items: mapReviews(dto.items), nextCursor: asText(dto.next_cursor) };
}

function mapShowcaseHeader(content: JsonRecord | null): ShowcaseHeader {
  const icon = content?.title_icon;
  const delay = content?.autoplay_delay;
  const background = asRecord(asArray(content?.items)[0]);
  return {
    autoplay: content?.autoplay === true,
    autoplayDelay:
      typeof delay === 'number' && Number.isFinite(delay)
        ? Math.min(AUTOPLAY_DELAY_MAX, Math.max(AUTOPLAY_DELAY_MIN, delay))
        : AUTOPLAY_DELAY_DEFAULT,
    backgroundImage: asHttpsUrl(background?.image),
    // Düz metin, en çok 60 karakter; boşsa başlık (ve simgesi) hiç çizilmez.
    title: typeof content?.title === 'string' ? content.title.trim().slice(0, TITLE_MAX_LENGTH) : '',
    titleColor: content?.title_color === 'light' ? 'light' : 'dark',
    titleIcon: TITLE_ICONS.includes(icon as ShowcaseTitleIcon) ? (icon as ShowcaseTitleIcon) : 'none',
  };
}

/** `page-designs` içindeki `instagram_showcase` bölümü. Gönderi yoksa bölüm başlığıyla birlikte gizlenir. */
export function mapInstagramShowcase(raw: unknown): InstagramShowcase {
  const content = asRecord(raw);
  return { ...mapShowcaseHeader(content), posts: mapPosts(content?.posts) };
}

/** `page-designs` içindeki `review_showcase` bölümü. */
export function mapReviewShowcase(raw: unknown): ReviewShowcase {
  const content = asRecord(raw);
  return { ...mapShowcaseHeader(content), reviews: mapReviews(content?.reviews) };
}
