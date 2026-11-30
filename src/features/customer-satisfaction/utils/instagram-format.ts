import type { InstagramPost, InstagramTileKind } from '../types/customer-satisfaction.types';

/** Binlik ayırıcı nokta (9.326). Hermes'in Intl desteği platforma göre değiştiği için elle biçimlenir. */
function groupThousands(value: number): string {
  return String(Math.trunc(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Türkçe kısa biçim, web'deki `Intl.NumberFormat('tr-TR', { notation: 'compact' })` ile aynı: 36,9 B · 1,2 Mn. */
function compactCount(value: number): string {
  const [divisor, unit] = value >= 1_000_000 ? [1_000_000, 'Mn'] : [1_000, 'B'];
  const rounded = Math.round((value / divisor) * 10) / 10;
  return `${String(rounded).replace('.', ',')} ${unit}`;
}

/** Profil sayıları: 10.000 altı tam (9.326), üstü kısa (36,9 B). Gelmeyen sayı null (ekranda hiç görünmez). */
export function formatProfileCount(value: number | null): string | null {
  if (value === null) return null;
  return value < 10000 ? groupThousands(value) : compactCount(value);
}

export function instagramTileKind(post: Pick<InstagramPost, 'type' | 'isReel'>): InstagramTileKind {
  if (post.isReel) return 'reel';
  if (post.type === 'carousel') return 'carousel';
  return post.type === 'video' ? 'video' : 'image';
}

/** Ekran okuyucu metni: "Instagram gönderisi, 12 beğeni, 3 yorum" (beğeni gizliyse yalnız yorum). */
export function instagramAccessibilityLabel(
  post: Pick<InstagramPost, 'type' | 'isReel' | 'likeCount' | 'commentsCount'>,
): string {
  const kind = instagramTileKind(post);
  const what = kind === 'reel' ? 'Instagram Reels' : kind === 'video' ? 'Instagram videosu' : 'Instagram gönderisi';
  const parts = [what];
  if (post.likeCount !== null) parts.push(`${post.likeCount} beğeni`);
  if (post.commentsCount !== null) parts.push(`${post.commentsCount} yorum`);
  return parts.join(', ');
}

export function nextFrame(index: number, count: number): number {
  return count <= 1 ? 0 : (index + 1) % count;
}

/** Çoklu gönderiler aynı anda dönmesin: sıraya göre 0–2,4 sn kaydırmalı başlangıç. */
export function slideOffsetMs(position: number): number {
  return (Math.abs(Math.trunc(position)) % 5) * 600;
}

/** Uzun biyografi kısaltılır, kelime ortasında kesilmez. */
export function shortBio(text: string | null, max = 150): { text: string; truncated: boolean } | null {
  if (!text) return null;
  const chars = [...text];
  if (chars.length <= max) return { text, truncated: false };
  const cut = chars.slice(0, max).join('');
  const space = cut.lastIndexOf(' ');
  return { text: `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`, truncated: true };
}

/** "https://www.haydigiy.com/" → "www.haydigiy.com". */
export function websiteLabel(url: string | null): string | null {
  if (!url) return null;
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
}
