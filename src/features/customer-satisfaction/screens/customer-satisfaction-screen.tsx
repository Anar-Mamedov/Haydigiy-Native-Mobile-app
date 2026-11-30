import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { YStack } from 'tamagui';
import { AppScreen, ScreenHeader } from '@/components/ui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { TabStrip } from '@/components/ui/tab-strip';
import { useInstagramFeedQuery, useReviewGalleryQuery } from '../api/customer-satisfaction.queries';
import { InstagramFeedView } from '../components/instagram-feed-view';
import { ReviewGalleryView } from '../components/review-gallery-view';
import { tabFromRouteParam } from '../hooks/use-customer-satisfaction-navigation';
import type { CustomerSatisfactionTab } from '../types/customer-satisfaction.types';
import { isFeedDisabled } from '../utils/feed-items';

const TABS: { key: CustomerSatisfactionTab; label: string }[] = [
  { key: 'instagram', label: 'Instagram' },
  { key: 'reviews', label: 'Müşteri Yorumları' },
];

/**
 * Müşteri Memnuniyeti ekranı (web `/musteri-memnuniyeti`): Instagram (varsayılan) ve Müşteri Yorumları sekmeleri.
 * İki bölümün ilk sayfası açılışta birlikte istenir; panelde kapalı (503 disabled) bölümün sekmesi gösterilmez,
 * ikisi de kapalıysa kısa bilgi metni. `?sekme=yorumlar` ile yorumlar sekmesi açılır.
 */
export function CustomerSatisfactionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ sekme?: string | string[] }>();
  const [selected, setSelected] = useState<CustomerSatisfactionTab>(() => tabFromRouteParam(params.sekme));
  const instagram = useInstagramFeedQuery('all');
  const reviews = useReviewGalleryQuery();

  const disabled: Record<CustomerSatisfactionTab, boolean> = {
    instagram: isFeedDisabled(instagram.data?.pages),
    reviews: isFeedDisabled(reviews.data?.pages),
  };
  const available = TABS.filter((tab) => !disabled[tab.key]);
  const active = available.some((tab) => tab.key === selected) ? selected : available[0]?.key;

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <AppScreen gap={0} header={<ScreenHeader onBack={handleBack} title="Müşteri Memnuniyeti" />} padding={0} scrollable={false}>
      {available.length > 1 ? (
        <TabStrip activeKey={active ?? selected} onChange={(key) => setSelected(key as CustomerSatisfactionTab)} tabs={available} />
      ) : null}
      {active === 'instagram' ? <InstagramFeedView /> : null}
      {active === 'reviews' ? <ReviewGalleryView /> : null}
      {!active ? (
        <YStack alignItems="center" flex={1} justifyContent="center" padding="$6">
          <Paragraph color="$color10" fontSize={14} textAlign="center">
            Bu sayfa yakında.
          </Paragraph>
        </YStack>
      ) : null}
    </AppScreen>
  );
}
