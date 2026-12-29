import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProductDetailScreen } from './product-detail-screen';
import { useProductDetailsQuery } from '@/features/product/api/product.queries';
import { mapProductDetailDto } from '@/features/product/api/product.mapper';
import { useAgeVerificationStore } from '@/features/product/store/use-age-verification-store';
import { renderWithTamagui } from '@/test/render-with-tamagui';

const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockCanGoBack = true;

jest.mock('expo-router', () => ({
  useFocusEffect: jest.fn(),
  useLocalSearchParams: () => ({ id: 'kaldirilan-urun' }),
  useRouter: () => ({
    back: mockBack,
    canGoBack: () => mockCanGoBack,
    push: jest.fn(),
    replace: mockReplace,
  }),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ bottom: 0, left: 0, right: 0, top: 0 }),
}));

jest.mock('@/features/promotions/components/top-banner', () => ({
  TopBanner: () => null,
}));

const mockMissingResourceRedirect = jest.fn();
jest.mock('@/features/seo-redirect/components/missing-resource-redirect', () => ({
  MissingResourceRedirect: (props: { webPath: string }) => {
    mockMissingResourceRedirect(props);
    return null;
  },
}));

jest.mock('@/features/product/api/product.queries', () => ({
  useProductDetailsQuery: jest.fn(),
}));

jest.mock('@/features/cart/api/cart.queries', () => ({
  useAddToCartMutation: () => ({ mutate: jest.fn() }),
  useAddBundleToCartMutation: () => ({ mutate: jest.fn(), isPending: false }),
  useCartCount: () => 0,
}));

jest.mock('@/features/cart/hooks/use-go-to-cart-after-add', () => ({
  useGoToCartAfterAdd: () => jest.fn(),
}));

jest.mock('@/features/shipping/api/shipping.queries', () => ({
  useShippingEstimateQuery: () => ({}),
}));

jest.mock('@/features/favorite/api/favorite.queries', () => ({
  useToggleFavorite: () => ({ isFavorite: false, toggleFavorite: jest.fn() }),
}));

jest.mock('@/utils/recently-viewed', () => ({
  trackViewedProduct: jest.fn(),
}));

// Aşağı çekerek kapatma hareketi kendi testinde sınanır; hareket kütüphanesi jest'te çalışmıyor.
jest.mock('@/components/ui/pull-to-dismiss-scroll-view', () => ({
  PullToDismissScrollView: ({ children }: { children: React.ReactNode }) => children,
}));

// Geçiş animasyonundan sonra yüklenen alt bölümler (yorum, soru, açıklama) bu ekran testlerinin konusu değil.
jest.mock('@/components/ui/deferred-mount', () => ({
  DeferredMount: () => null,
}));

jest.mock('@/features/insider/hooks/use-insider-page-tracking', () => ({
  useTrackProductDetailView: jest.fn(),
}));

jest.mock('@/features/analytics/hooks/use-analytics-commerce-tracking', () => ({
  useTrackAnalyticsProductView: jest.fn(),
}));

jest.mock('@/features/insider/components/insider-recommendation-sections', () => ({
  InsiderRecommendationSections: () => null,
}));

jest.mock('../hooks/use-preview-color-options', () => ({
  usePreviewColorOptions: () => undefined,
}));

describe('ProductDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCanGoBack = true;
  });

  it('resolves the SEO redirect of a removed product from its web address', () => {
    jest.mocked(useProductDetailsQuery).mockReturnValue({
      data: undefined,
      error: { isAxiosError: true, response: { status: 404 } },
      isError: true,
      isPending: false,
      refetch: jest.fn(),
    } as never);

    render(<ProductDetailScreen />);

    expect(mockMissingResourceRedirect).toHaveBeenCalledWith({ webPath: '/kaldirilan-urun' });
  });

  describe('header back button', () => {
    function renderLoadError() {
      jest.mocked(useProductDetailsQuery).mockReturnValue({
        data: undefined,
        error: new Error('network'),
        isError: true,
        isPending: false,
        refetch: jest.fn(),
      } as never);

      renderWithTamagui(<ProductDetailScreen />);
    }

    it('returns to home when the product was opened from a link with nothing to go back to', () => {
      mockCanGoBack = false;
      renderLoadError();

      fireEvent.press(screen.getByLabelText('Geri dön'));

      expect(mockReplace).toHaveBeenCalledWith('/');
      expect(mockBack).not.toHaveBeenCalled();
    });

    it('goes back when there is history', () => {
      renderLoadError();

      fireEvent.press(screen.getByLabelText('Geri dön'));

      expect(mockBack).toHaveBeenCalledTimes(1);
      expect(mockReplace).not.toHaveBeenCalled();
    });
  });

  describe('age confirmation', () => {
    const PRODUCT_NAME = 'Vücut Çorabı Siyah';
    const QUESTION = '18 yaşından büyük müsünüz?';

    function renderProduct(requiresAgeVerification: boolean) {
      jest.mocked(useProductDetailsQuery).mockReturnValue({
        data: mapProductDetailDto({
          id: 113768,
          name: PRODUCT_NAME,
          slug: 'vucut-corabi-siyah-113768',
          price: 249.99,
          requires_age_verification: requiresAgeVerification,
        }),
        error: null,
        isError: false,
        isPending: false,
        refetch: jest.fn(),
      } as never);

      return renderWithTamagui(<ProductDetailScreen />);
    }

    beforeEach(() => {
      useAgeVerificationStore.setState({ isConfirmed: false });
    });

    it('asks before showing anything of an adult product and shows it after "Evet"', () => {
      renderProduct(true);

      expect(screen.getByText(QUESTION)).toBeTruthy();
      expect(screen.queryByText(PRODUCT_NAME, { exact: false })).toBeNull();
      expect(screen.queryByText('Sepete Ekle')).toBeNull();

      fireEvent.press(screen.getByRole('button', { name: 'Evet' }));

      expect(screen.queryByText(QUESTION)).toBeNull();
      expect(screen.getByText(PRODUCT_NAME, { exact: false })).toBeTruthy();
      expect(mockBack).not.toHaveBeenCalled();
    });

    it('leaves the product page with "Hayır" and asks again next time', () => {
      const first = renderProduct(true);
      fireEvent.press(screen.getByRole('button', { name: 'Hayır' }));

      expect(mockBack).toHaveBeenCalledTimes(1);
      expect(screen.queryByText(PRODUCT_NAME, { exact: false })).toBeNull();
      first.unmount();

      renderProduct(true);
      expect(screen.getByText(QUESTION)).toBeTruthy();
    });

    it('goes home with "Hayır" when the product was opened from a link', () => {
      mockCanGoBack = false;
      renderProduct(true);

      fireEvent.press(screen.getByRole('button', { name: 'Hayır' }));

      expect(mockReplace).toHaveBeenCalledWith('/');
      expect(mockBack).not.toHaveBeenCalled();
    });

    it('does not ask for a regular product', () => {
      renderProduct(false);

      expect(screen.queryByText(QUESTION)).toBeNull();
      expect(screen.getByText(PRODUCT_NAME, { exact: false })).toBeTruthy();
    });
  });
});
