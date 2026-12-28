import { act, renderHook } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useProductDetailController } from './use-product-detail-controller';
import { useProductDetailsQuery } from '@/features/product/api/product.queries';

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockBack = jest.fn();
let mockCanGoBack = true;
const mockAddToCart = jest.fn();
const mockAddBundleToCart = jest.fn();
const mockGoToCartAfterAdd = jest.fn();
let mockParams: Record<string, string> = { id: 'deneme-urun' };

jest.mock('expo-router', () => ({
  useFocusEffect: jest.fn(),
  useLocalSearchParams: () => mockParams,
  useRouter: () => ({
    back: mockBack,
    canGoBack: () => mockCanGoBack,
    push: mockPush,
    replace: mockReplace,
  }),
}));

jest.mock('@/features/product/api/product.queries', () => ({
  useProductDetailsQuery: jest.fn(),
}));

jest.mock('@/features/cart/api/cart.queries', () => ({
  useAddToCartMutation: () => ({ mutate: mockAddToCart, isPending: false }),
  useAddBundleToCartMutation: () => ({ mutate: mockAddBundleToCart, isPending: false }),
}));

jest.mock('@/features/cart/hooks/use-go-to-cart-after-add', () => ({
  useGoToCartAfterAdd: () => mockGoToCartAfterAdd,
}));

jest.mock('@/features/shipping/api/shipping.queries', () => ({
  useShippingEstimateQuery: () => ({ data: { message: 'Yarın kargoda' } }),
}));

jest.mock('@/features/favorite/api/favorite.queries', () => ({
  useToggleFavorite: () => ({ isFavorite: false, toggleFavorite: jest.fn() }),
}));

jest.mock('@/features/insider/hooks/use-insider-page-tracking', () => ({
  useTrackProductDetailView: jest.fn(),
}));

jest.mock('@/features/analytics/hooks/use-analytics-commerce-tracking', () => ({
  useTrackAnalyticsProductView: jest.fn(),
}));

jest.mock('@/utils/recently-viewed', () => ({
  trackViewedProduct: jest.fn(),
}));

// Renk önizlemesi sorgu önbelleğini okur; burada yalnızca kontrolcünün onu nasıl kullandığı sınanır.
const mockPreviewColorOptions = jest.fn();
jest.mock('./use-preview-color-options', () => ({
  usePreviewColorOptions: (...args: unknown[]) => mockPreviewColorOptions(...args),
}));

const mockRequestNotification = jest.fn(async (_variant: unknown) => undefined);
jest.mock('./use-notify-stock', () => ({
  useNotifyStock: () => ({
    closeConfirmation: jest.fn(),
    isConfirmationOpen: false,
    isNotifying: false,
    isVariantNotified: () => false,
    requestNotification: (variant: unknown) => mockRequestNotification(variant),
  }),
}));

const useProductDetailsQueryMock = useProductDetailsQuery as jest.MockedFunction<
  typeof useProductDetailsQuery
>;

const SIZE_M = { id: '101', name: 'M', quantity: 5, price: 309.99, hasStock: true, pivotId: '4321' };
const SIZE_L = { id: '102', name: 'L', quantity: 0, price: 309.99, hasStock: false };

function makeProduct(overrides: Record<string, unknown> = {}) {
  return {
    id: '95236',
    title: 'Uzun Kollu Cepli Gömlek Siyah - 31678.264.',
    slug: 'uzun-kollu-cepli-gomlek-siyah',
    price: 309.99,
    imageUrl: 'https://cdn/gomlek.webp',
    brand: 'HaydiGiy',
    sellerName: 'HaydiGiy',
    currency: 'TRY',
    description: '',
    rating: 0,
    reviewCount: 0,
    category: 'Gömlek',
    variants: [SIZE_M, SIZE_L],
    ...overrides,
  };
}

/** Paketin kendi varyantı yoktur; bedenler paketteki her ürün için ayrı seçilir. */
function makeBundleProduct() {
  return makeProduct({
    id: '97045',
    title: 'Deneme bundle',
    slug: 'deneme-bundle',
    variants: [],
    isBundle: true,
    bundleItems: [
      {
        bundleItemId: 12,
        productId: 525212,
        title: 'Kemer Detaylı Elbise',
        slug: null,
        imageUrl: '',
        price: 1250,
        oldPrice: null,
        regularUnitPrice: 1250,
        quantity: 1,
        isAvailable: true,
        variants: [
          { key: '3510-0', variantId: '3510', name: 'S', name2: null, stock: 4, hasStock: true },
        ],
      },
    ],
    bundleSummary: {
      itemCount: 1,
      itemsTotal: 2500,
      bundlePrice: 2000,
      savings: 500,
      savingsPercent: 20,
      isSellable: true,
      maxQuantity: 10,
    },
  });
}

function setup(
  queryState: Record<string, unknown> = {},
  params: Record<string, string> = { id: 'deneme-urun' },
) {
  mockParams = params;
  useProductDetailsQueryMock.mockReturnValue({
    data: makeProduct(),
    error: undefined,
    isError: false,
    isPending: false,
    refetch: jest.fn(),
    ...queryState,
  } as never);

  return renderHook(() => useProductDetailController());
}

beforeEach(() => {
  jest.clearAllMocks();
  mockPreviewColorOptions.mockReturnValue(undefined);
  mockCanGoBack = true;
  jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
});

describe('useProductDetailController — popülerlik listesi', () => {
  it('asks the detail for the popularity list the product was opened from', () => {
    setup({}, { id: 'deneme-urun', best: 'favorites' });

    expect(useProductDetailsQueryMock).toHaveBeenCalledWith('deneme-urun', { best: 'favorites' });
  });

  it('asks the detail with the list category when it came with the list', () => {
    setup({}, { id: 'deneme-urun', best: 'views', c: '260' });

    expect(useProductDetailsQueryMock).toHaveBeenCalledWith('deneme-urun', { best: 'views', categoryId: '260' });
  });

  it('ignores an unsupported list value and a category left over without a list', () => {
    setup({}, { id: 'deneme-urun', best: 'reviews', c: '260' });

    expect(useProductDetailsQueryMock).toHaveBeenCalledWith('deneme-urun', {});
  });

  it('keeps the list and its category when switching color', () => {
    const { result } = setup({}, { id: 'deneme-urun', best: 'views', c: '260' });

    act(() =>
      result.current.handleColorSelect({
        id: '3',
        slug: 'deneme-urun-mavi',
        name: 'Mavi',
        price: 199.99,
        imageUrl: 'https://example.com/m.png',
      } as never),
    );

    expect(mockReplace).toHaveBeenCalledWith(
      expect.objectContaining({
        params: expect.objectContaining({ id: 'deneme-urun-mavi', best: 'views', c: '260' }),
      }),
    );
  });

  it('keeps the popularity list when switching to a similar product', () => {
    const { result } = setup({}, { id: 'deneme-urun', best: 'sales' });

    act(() =>
      result.current.handleSimilarProductPress({
        id: '2',
        slug: 'benzer-urun',
        name: 'Benzer Ürün',
        price: 199.99,
        imageUrl: 'https://example.com/b.png',
      } as never),
    );

    expect(mockReplace).toHaveBeenCalledWith(
      expect.objectContaining({ params: expect.objectContaining({ id: 'benzer-urun', best: 'sales' }) }),
    );
  });
});

describe('useProductDetailController — sepete ekleme', () => {
  it('adds the selected size and takes the shopper to the cart', () => {
    const { result } = setup();

    act(() => result.current.setSelectedVariant(SIZE_M as never));
    act(() => result.current.handleAddToCart());

    // Sepet ucu bedenin pivot id'sini bekler.
    expect(mockAddToCart.mock.calls[0][0]).toEqual(
      expect.objectContaining({ variantId: '4321' }),
    );
    expect(result.current.showSizeSheet).toBe(false);
    expect(mockGoToCartAfterAdd).toHaveBeenCalledTimes(1);
  });

  it('opens the size sheet instead of adding when no size is chosen', () => {
    const { result } = setup();

    act(() => result.current.handleAddToCart());

    expect(result.current.showSizeSheet).toBe(true);
    expect(mockAddToCart).not.toHaveBeenCalled();
  });

  // Regresyon: beden id'si çözülemediğinde ekran hiçbir şey eklemeden sepete
  // yönlendiriyor ve kullanıcı sessizce boş sepetle kalıyordu.
  it('never sends the shopper to the cart when no variant id can be resolved', () => {
    const { result } = setup({ data: makeProduct({ variants: [] }) });

    act(() => result.current.handleAddToCart());

    expect(mockAddToCart).not.toHaveBeenCalled();
    expect(mockGoToCartAfterAdd).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalledWith(
      'Hata',
      'Bu ürün için beden bilgisi bulunamadı, sepete eklenemedi.',
    );
  });

  // Regresyon: istek başarısız olduğunda hiçbir geri bildirim verilmiyordu.
  it('surfaces the backend message when the request fails', () => {
    const { result } = setup();

    act(() => result.current.setSelectedVariant(SIZE_M as never));
    act(() => result.current.handleAddToCart());
    act(() =>
      mockAddToCart.mock.calls[0][1].onError({
        isAxiosError: true,
        response: { status: 400, data: { message: 'Stokta yok.' } },
      }),
    );

    expect(Alert.alert).toHaveBeenCalledWith('Hata', 'Stokta yok.');
  });

  it('falls back to a readable message when the backend sends none', () => {
    const { result } = setup();

    act(() => result.current.setSelectedVariant(SIZE_M as never));
    act(() => result.current.handleAddToCart());
    act(() => mockAddToCart.mock.calls[0][1].onError(new Error('Network Error')));

    // Teknik hata metni değil, kullanıcıya yazılmış Türkçe mesaj gösterilir.
    expect(Alert.alert).toHaveBeenCalledWith(
      'Hata',
      'Ürün sepete eklenemedi. Lütfen tekrar deneyin.',
    );
  });
});

describe('useProductDetailController — beden fiyatı', () => {
  const SIZE_S_SPECIAL = { id: '103', name: 'S', quantity: 3, price: 279.99, hasStock: true, pivotId: '4322' };
  const SIZE_XL_NO_PRICE = { id: '104', name: 'XL', quantity: 2, price: 0, hasStock: true, pivotId: '4323' };

  function setupWithSizePrices() {
    return setup({
      data: makeProduct({
        firstPrice: 349.99,
        hasDiscount: true,
        discountRate: 11,
        variants: [SIZE_S_SPECIAL, SIZE_XL_NO_PRICE],
      }),
    });
  }

  it('shows the product default price until a size is selected', () => {
    const { result } = setupWithSizePrices();

    expect(result.current.displayPricing).toEqual({
      discountRate: 11,
      firstPrice: 349.99,
      hasDiscount: true,
      price: 309.99,
    });
  });

  it('switches to the selected size price and recalculates its discount', () => {
    const { result } = setupWithSizePrices();

    act(() => result.current.setSelectedVariant(SIZE_S_SPECIAL as never));

    expect(result.current.displayPricing).toEqual({
      discountRate: 20,
      firstPrice: 349.99,
      hasDiscount: true,
      price: 279.99,
    });
  });

  it('keeps the product default price for a size without its own price', () => {
    const { result } = setupWithSizePrices();

    act(() => result.current.setSelectedVariant(SIZE_XL_NO_PRICE as never));

    expect(result.current.displayPricing?.price).toBe(309.99);
    expect(result.current.displayPricing?.discountRate).toBe(11);
  });
});

describe('useProductDetailController — paket ürün', () => {
  it('opens the package sheet instead of the size sheet', () => {
    const { result } = setup({ data: makeBundleProduct() });

    act(() => result.current.handleAddToCart());

    expect(result.current.bundle.isSheetOpen).toBe(true);
    expect(result.current.showSizeSheet).toBe(false);
    // Paket tek varyantla sepete eklenemez.
    expect(mockAddToCart).not.toHaveBeenCalled();
  });

  it('exposes the package items and summary to the screen', () => {
    const { result } = setup({ data: makeBundleProduct() });

    expect(result.current.bundle.isBundle).toBe(true);
    expect(result.current.bundle.items).toHaveLength(1);
    expect(result.current.bundle.summary?.bundlePrice).toBe(2000);
  });

  it('treats a normal product as a non-package', () => {
    const { result } = setup();

    expect(result.current.bundle.isBundle).toBe(false);
    expect(result.current.bundle.summary).toBeNull();
  });

  it('opens a package item on top of the package after closing the sheet', () => {
    const { result } = setup({ data: makeBundleProduct() });
    const item = { ...result.current.bundle.items[0], slug: 'kemer-detayli-elbise' };

    act(() => result.current.bundle.openSheet());
    act(() => result.current.bundle.openItemProduct(item));

    expect(result.current.bundle.isSheetOpen).toBe(false);
    // push: geri dönünce paket ve beden seçimleri yerinde kalır.
    expect(mockPush).toHaveBeenCalledWith('/product/kemer-detayli-elbise');
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('adds a package item alone and stays on the package once the request succeeds', () => {
    const { result } = setup({ data: makeBundleProduct() });

    act(() => result.current.bundle.selection.selectVariant(12, '3510'));
    act(() => result.current.bundle.buySingleItem(result.current.bundle.items[0]));

    // Paket değil, yalnızca seçili bedeniyle bu kalem sepete gider.
    expect(mockAddBundleToCart).not.toHaveBeenCalled();
    expect(mockAddToCart).toHaveBeenCalledWith(expect.objectContaining({ variantId: '3510' }), expect.any(Object));

    act(() => mockAddToCart.mock.calls[0][1].onSuccess());

    // Webdeki gibi sepete geçilmez; kalemin butonu "Tekli Ürün Eklendi" onayını gösterir.
    expect(mockGoToCartAfterAdd).not.toHaveBeenCalled();
    expect(result.current.bundle.addedItemId).toBe(12);
  });
});

describe('useProductDetailController — beden durumu', () => {
  it('flags a sold-out size so the footer can offer a stock notification', () => {
    const { result } = setup();

    expect(result.current.isSelectedVariantOutOfStock).toBe(false);

    act(() => result.current.setSelectedVariant(SIZE_L as never));

    expect(result.current.isSelectedVariantOutOfStock).toBe(true);
  });

  it('requests the stock notification with the selected size itself', () => {
    const { result } = setup();

    act(() => result.current.setSelectedVariant(SIZE_L as never));
    act(() => result.current.handleNotifyMe());

    expect(mockRequestNotification).toHaveBeenCalledWith(SIZE_L);
  });

  it('applies the size the calculator recommends, ignoring letter case', () => {
    const { result } = setup();

    act(() => result.current.applyCalculatedSize('m'));

    expect(result.current.selectedVariant?.id).toBe('101');
  });

  it('keeps the current selection when the recommended size does not exist', () => {
    const { result } = setup();

    act(() => result.current.applyCalculatedSize('XXL'));

    expect(result.current.selectedVariant).toBeNull();
  });

  it('does not select the calculated size when the product is closed for sale', () => {
    const { result } = setup({ data: makeProduct({ isApprovedForSale: false }) });

    act(() => result.current.applyCalculatedSize('M'));

    expect(result.current.selectedVariant).toBeNull();
  });
});

describe('useProductDetailController — türetilen görünüm verisi', () => {
  it('renders the list-card preview while the detail request is still running', () => {
    const { result } = setup(
      { data: undefined, isPending: true },
      { id: '95236', title: 'Önizleme Ürünü', price: '149.9', imageUrl: 'https://cdn/p.webp' },
    );

    expect(result.current.displayData?.title).toBe('Önizleme Ürünü');
    expect(result.current.displayData?.price).toBe(149.9);
    expect(result.current.areProductOptionsLoading).toBe(true);
  });

  it('has nothing to display when neither the response nor preview params exist', () => {
    const { result } = setup({ data: undefined, isPending: true });

    expect(result.current.displayData).toBeNull();
    expect(result.current.productCode).toBe('');
    expect(result.current.productImages).toEqual([]);
  });

  it('falls back to the cover image when the product has no gallery', () => {
    const { result } = setup();

    expect(result.current.productImages).toEqual(['https://cdn/gomlek.webp']);
  });

  it('prefers the gallery images when they exist', () => {
    const images = ['https://cdn/1.webp', 'https://cdn/2.webp'];
    const { result } = setup({ data: makeProduct({ images }) });

    expect(result.current.productImages).toEqual(images);
  });

  it('reads the product code from the title for the pinned badge', () => {
    const { result } = setup();

    expect(result.current.productCode).toBe('31678.264.');
  });

  it('passes the shipping estimate through to the screen', () => {
    const { result } = setup();

    expect(result.current.shippingMessage).toBe('Yarın kargoda');
    expect(result.current.shippingEstimate).toEqual({ message: 'Yarın kargoda' });
  });

  it('shows the cached colours before the detail arrives, like the web initialProduct', () => {
    const cachedColors = [{ id: '95237', imageUrl: 'https://cdn/beyaz.webp', name: 'Beyaz', price: 0, slug: 'beyaz-gomlek' }];
    mockPreviewColorOptions.mockReturnValue(cachedColors);

    const { result } = setup(
      { data: undefined, isPending: true },
      { id: 'uzun-kollu-cepli-gomlek-siyah', title: 'Önizleme Ürünü', price: '149.9', imageUrl: 'https://cdn/p.webp' },
    );

    expect(mockPreviewColorOptions).toHaveBeenCalledWith('uzun-kollu-cepli-gomlek-siyah', true);
    expect(result.current.colorOptions).toEqual(cachedColors);
  });

  it('switches to the product colours once the detail arrives', () => {
    const productColors = [{ id: '95238', imageUrl: 'https://cdn/lacivert.webp', name: 'Lacivert', price: 0, slug: 'lacivert-gomlek' }];

    const { result } = setup({ data: makeProduct({ otherColors: productColors }) });

    expect(mockPreviewColorOptions).toHaveBeenCalledWith('deneme-urun', false);
    expect(result.current.colorOptions).toEqual(productColors);
  });

  it('pairs the high-resolution images with the gallery images for the carousel fade', () => {
    const images = ['https://cdn/medium/1.webp', 'https://cdn/medium/2.webp'];
    const largeImages = ['https://cdn/large/1.webp', 'https://cdn/large/2.webp'];
    const { result } = setup({ data: makeProduct({ images, largeImages }) });

    expect(result.current.productImages).toEqual(images);
    expect(result.current.productHighResImages).toEqual(largeImages);
  });

  it('has no high-resolution pair while only the cover or preview image is shown', () => {
    const { result } = setup({ data: makeProduct({ largeImages: ['https://cdn/large/1.webp'] }) });

    expect(result.current.productImages).toEqual(['https://cdn/gomlek.webp']);
    expect(result.current.productHighResImages).toBeUndefined();
  });
});

describe('useProductDetailController — yönlendirme', () => {
  it('opens the reviews and questions screens for the loaded product', () => {
    const { result } = setup();

    act(() => result.current.openReviews());
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/(tabs)/product-reviews',
      params: { slug: 'uzun-kollu-cepli-gomlek-siyah' },
    });

    act(() => result.current.openQuestions());
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/(tabs)/product-questions',
      params: { slug: 'uzun-kollu-cepli-gomlek-siyah' },
    });
  });

  it('replaces the screen with a preview when another colour is picked', () => {
    const { result } = setup();

    act(() =>
      result.current.handleColorSelect({
        id: '95237',
        name: 'Beyaz Gömlek',
        slug: 'beyaz-gomlek',
        imageUrl: 'https://cdn/beyaz.webp',
        price: 0,
      } as never),
    );

    expect(mockReplace).toHaveBeenCalledTimes(1);
    expect(mockReplace.mock.calls[0][0].params).toEqual(
      expect.objectContaining({
        id: 'beyaz-gomlek',
        title: 'Beyaz Gömlek',
        // Fiyat gelmediğinde kardeş renk mevcut ürünün fiyatını devralır.
        price: '309.99',
      }),
    );
  });

  it('goes back from the header or a pull-down when there is history', () => {
    const { result } = setup();

    act(() => result.current.handleBack());

    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('falls back to home when the detail was opened directly by a deep link', () => {
    mockCanGoBack = false;
    const { result } = setup();

    act(() => result.current.handleBack());

    expect(mockReplace).toHaveBeenCalledWith('/');
    expect(mockBack).not.toHaveBeenCalled();
  });
});
