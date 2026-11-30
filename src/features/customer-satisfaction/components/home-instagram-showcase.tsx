import { useCallback, useMemo, useState } from 'react';
import { mapInstagramShowcase } from '../api/customer-satisfaction.mapper';
import { useCustomerSatisfactionNavigation } from '../hooks/use-customer-satisfaction-navigation';
import type { InstagramPost } from '../types/customer-satisfaction.types';
import { InstagramStripCard } from './instagram-strip-card';
import { ShowcaseStrip } from './showcase-strip';

type HomeInstagramShowcaseProps = {
  /** `page-designs/mobile` bölümünün ham içeriği; eşleme burada yapılır. */
  content: unknown;
  width: number;
};

/**
 * Tasarım sihirbazındaki "Instagram Şeridi" (`instagram_showcase`). Veri sayfa tasarımı yanıtında gelir, ayrı istek
 * yok. Gönderi yoksa (bölüm kapalı, Instagram kapalı ya da sunucu hatası) bölüm başlığıyla birlikte hiç çizilmez.
 */
export function HomeInstagramShowcase({ content, width }: HomeInstagramShowcaseProps) {
  const showcase = useMemo(() => mapInstagramShowcase(content), [content]);
  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(() => new Set());
  const { openInstagramPost, openSatisfactionPage } = useCustomerSatisfactionNavigation();
  const posts = useMemo(() => showcase.posts.filter((post) => !hiddenIds.has(post.id)), [showcase.posts, hiddenIds]);
  const hidePost = useCallback((postId: string) => setHiddenIds((current) => new Set(current).add(postId)), []);
  const renderCard = useCallback(
    (post: InstagramPost) => <InstagramStripCard onImageError={hidePost} onPress={openInstagramPost} post={post} />,
    [hidePost, openInstagramPost],
  );

  if (posts.length === 0) return null;

  return (
    <ShowcaseStrip
      data={posts}
      header={showcase}
      keyExtractor={(post) => post.id}
      onSeeAll={() => openSatisfactionPage('instagram')}
      renderCard={renderCard}
      testID="home-instagram-showcase"
      width={width}
    />
  );
}
