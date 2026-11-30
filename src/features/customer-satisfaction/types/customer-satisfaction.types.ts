/** Müşteri Memnuniyeti alan modelleri (connect DTO'larından eşlenmiş, ekranların kullandığı biçim). */

export type InstagramPostType = 'image' | 'video' | 'carousel';
export type InstagramTileKind = 'reel' | 'carousel' | 'video' | 'image';

export interface InstagramFrame {
  imageUrl: string;
  altText: string | null;
}

export interface InstagramPost {
  id: string;
  type: InstagramPostType;
  isReel: boolean;
  imageUrl: string;
  permalink: string;
  likeCount: number | null;
  commentsCount: number | null;
  /** Kartta dönen kareler; çoklu olmayan gönderide tek kare (kapak). */
  frames: InstagramFrame[];
}

export interface InstagramProfile {
  username: string;
  name: string | null;
  avatarUrl: string | null;
  mediaCount: number | null;
  followersCount: number | null;
  followsCount: number | null;
  biography: string | null;
  website: string | null;
  profileUrl: string | null;
}

/** `disabled`: bölüm panelde kapalı (sekme gösterilmez). */
export interface FeedPage<T> {
  items: T[];
  nextCursor: string | null;
  disabled: boolean;
}

export interface InstagramFeedPage extends FeedPage<InstagramPost> {
  profile: InstagramProfile | null;
}

export interface ReviewProduct {
  name: string;
  slug: string | null;
  imageUrl: string | null;
  url: string | null;
}

export interface CustomerReview {
  id: number;
  rating: number;
  comment: string | null;
  imageUrl: string;
  reviewer: string | null;
  product: ReviewProduct;
}

export type ReviewGalleryPage = FeedPage<CustomerReview>;

export type ShowcaseTitleIcon = 'none' | 'instagram' | 'star' | 'camera' | 'heart' | 'chat';
export type ShowcaseTitleColor = 'dark' | 'light';

/** Ana sayfa şeridinin panelden gelen başlık ve davranış ayarları. */
export interface ShowcaseHeader {
  title: string;
  titleIcon: ShowcaseTitleIcon;
  titleColor: ShowcaseTitleColor;
  backgroundImage: string | null;
  autoplay: boolean;
  autoplayDelay: number;
}

export interface InstagramShowcase extends ShowcaseHeader {
  posts: InstagramPost[];
}

export interface ReviewShowcase extends ShowcaseHeader {
  reviews: CustomerReview[];
}

export type CustomerSatisfactionTab = 'instagram' | 'reviews';
