import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { postNotifyStock } from '@/services/notify-stock.service';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { ProductReviewsScreen } from './product-reviews-screen';
import { useProductReviewsQuery } from '../api/product-reviews.queries';

const mockPush = jest.fn();
const mockAddToCart = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn(), back: jest.fn(), canGoBack: () => true }),
  useLocalSearchParams: () => ({ slug: 'deneme-bundle' }),
  useFocusEffect: jest.fn(),
  usePathname: () => '/product-reviews',
  Link: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('@/features/promotions/components/top-banner', () => ({
  TopBanner: () => null,
}));

jest.mock('../api/product-reviews.queries', () => ({
  useProductReviewsQuery: jest.fn(),
}));

jest.mock('@/features/cart/api/cart.queries', () => ({
  useAddToCartMutation: () => ({ mutate: mockAddToCart, isPending: false }),
}));

jest.mock('@/features/cart/hooks/use-go-to-cart-after-add', () => ({
  useGoToCartAfterAdd: () => jest.fn(),
}));

jest.mock('@/features/shipping/api/shipping.queries', () => ({
  useShippingEstimateQuery: () => ({ data: undefined }),
}));

jest.mock('@/services/notify-stock.service', () => ({
  postNotifyStock: jest.fn(async () => undefined),
}));

jest.mock('@/features/auth/store/use-auth-store', () => ({
  useAuthStore: (selector: (state: { user: { id: number } }) => unknown) =>
    selector({ user: { id: 1 } }),
}));

const useReviewsMock = useProductReviewsQuery as jest.MockedFunction<typeof useProductReviewsQuery>;

const SIZE_M = { id: '101', name: 'M', hasStock: true, price: 309.99 };
/** `id` genel beden tanımı, `pivotId` ürünün kendi beden satırı; bilerek farklılar. */
const SOLD_OUT_SIZE = {
  id: '233',
  name: 'L',
  pivotId: '4322',
  price: 0,
  quantity: 0,
  hasStock: false,
};

function makePage(isBundle: boolean) {
  return {
    product: {
      id: '97045',
      name: isBundle ? 'Deneme bundle' : 'Uzun Kollu Gömlek',
      imageUrl: '',
      price: '2000',
      cartCount: 0,
      favoritesCount: 0,
      totalQuantity: 5,
      featureIcons: [],
      // Paket ürünün kendi varyantı yoktur; bedenler paketteki ürünlerde seçilir.
      variants: isBundle ? [] : [SIZE_M, SOLD_OUT_SIZE],
      isBundle,
      slug: isBundle ? 'deneme-bundle' : 'uzun-kollu-gomlek',
    },
    summary: { average: 4.5, total: 2, stars: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 }, withPhotos: 0 },
    filterValues: { heights: [], sizes: [], weights: [] },
    reviews: [],
  };
}

function renderScreen(isBundle: boolean) {
  useReviewsMock.mockReturnValue({
    data: makePage(isBundle),
    isPending: false,
    isError: false,
  } as never);

  return renderWithTamagui(<ProductReviewsScreen />);
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('ProductReviewsScreen — paket ürün', () => {
  it('sends the shopper to the product detail instead of adding the package with one variant', () => {
    renderScreen(true);

    fireEvent.press(screen.getByText('Sepete Ekle'));

    // Pakette HER ürün için ayrı beden seçilmeli; bu yalnızca detayda yapılabilir.
    expect(mockAddToCart).not.toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('/product/deneme-bundle');
  });

  it('keeps the normal add-to-cart flow for a regular product', () => {
    renderScreen(false);

    fireEvent.press(screen.getByText('Sepete Ekle'));

    // Bedeni seçilmemiş normal ürün: beden alt sayfası açılır, detaya gidilmez.
    expect(mockPush).not.toHaveBeenCalled();
  });
});

describe('ProductReviewsScreen — gelince haber ver', () => {
  it("requests the product's own size row and marks that size as requested", async () => {
    renderScreen(false);

    fireEvent.press(screen.getByText('Sepete Ekle'));
    fireEvent.press(screen.getByLabelText('Beden L stokta yok, gelince haber ver'));
    fireEvent.press(screen.getByTestId('sheet-notify-me'));

    await waitFor(() => {
      expect(screen.getByTestId('sheet-notify-requested')).toBeTruthy();
    });
    expect(postNotifyStock).toHaveBeenCalledTimes(1);
    expect(postNotifyStock).toHaveBeenCalledWith(4322);
  });
});
