import { useCallback } from 'react';
import { type Href, useRouter } from 'expo-router';
import { handleLinkPress } from '@/utils/link-handler';
import type { CustomerReview, CustomerSatisfactionTab, InstagramPost } from '../types/customer-satisfaction.types';

export const CUSTOMER_SATISFACTION_ROUTE = '/musteri-memnuniyeti';
/** Web ile aynı sekme parametresi (`/musteri-memnuniyeti?sekme=yorumlar`), derin bağlantı da bunu taşır. */
export const REVIEWS_TAB_PARAM = 'yorumlar';

/** Rota parametresi → sekme: yalnız `yorumlar` yorumlar sekmesini açar, gerisi Instagram. */
export function tabFromRouteParam(value: unknown): CustomerSatisfactionTab {
  const param = Array.isArray(value) ? value[0] : value;
  return param === REVIEWS_TAB_PARAM ? 'reviews' : 'instagram';
}

/**
 * Müşteri Memnuniyeti gezintileri:
 *  - Instagram kartı → gönderi; cihazda Instagram uygulaması varsa onunla, yoksa tarayıcıda açılır (uygulama içi
 *    WebView'da Instagram oturumu olmadığı için önerilmiyor, brif §1.3).
 *  - Yorum kartı → uygulamanın kendi ürün ekranı (`/product/{slug}`); slug yoksa ürün adresi bağlantı eşlemesinden geçer.
 *  - "Tümünü gör" → Müşteri Memnuniyeti ekranının ilgili sekmesi.
 */
export function useCustomerSatisfactionNavigation() {
  const router = useRouter();

  const openInstagramPost = useCallback((post: Pick<InstagramPost, 'permalink'>) => handleLinkPress(post.permalink), []);

  const openReviewProduct = useCallback(
    (review: Pick<CustomerReview, 'product'>) => {
      const { slug, url } = review.product;
      if (slug) {
        router.push({ params: { id: slug }, pathname: '/product/[id]' });
        return;
      }
      handleLinkPress(url);
    },
    [router],
  );

  const openSatisfactionPage = useCallback(
    (tab: CustomerSatisfactionTab) => {
      router.push((tab === 'reviews' ? `${CUSTOMER_SATISFACTION_ROUTE}?sekme=${REVIEWS_TAB_PARAM}` : CUSTOMER_SATISFACTION_ROUTE) as Href);
    },
    [router],
  );

  return { openInstagramPost, openReviewProduct, openSatisfactionPage };
}
