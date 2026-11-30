import type { FeedPage } from '../types/customer-satisfaction.types';

/**
 * Sayfaları tek listeye açar; sayfa sınırında tekrar gelen kimlik ikinci kez eklenmez (brif §1.4).
 * Görseli yüklenemeyip `hiddenIds`'e alınan öğeler de düşer (kart gizlenir).
 */
export function uniqueFeedItems<T extends { id: string | number }>(
  pages: readonly FeedPage<T>[] | undefined,
  hiddenIds: ReadonlySet<string> = new Set(),
): T[] {
  const seen = new Set<string>();
  const items: T[] = [];
  for (const page of pages ?? []) {
    for (const item of page.items) {
      const key = String(item.id);
      if (!seen.has(key) && !hiddenIds.has(key)) {
        seen.add(key);
        items.push(item);
      }
    }
  }
  return items;
}

/** İlk sayfa "bölüm panelde kapalı" dediyse sekme gösterilmez. */
export function isFeedDisabled<T>(pages: readonly FeedPage<T>[] | undefined): boolean {
  return pages?.[0]?.disabled === true;
}
