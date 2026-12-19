import { fireEvent, screen } from '@testing-library/react-native';
import { ProductListScreen } from './product-list-screen';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { useInfiniteSearchProductsQuery } from '@/features/product/api/product.queries';

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockBack = jest.fn();
const mockCanGoBack = jest.fn().mockReturnValue(true);

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    back: mockBack,
    canGoBack: mockCanGoBack,
  }),
  router: {
    get push() { return mockPush; },
    get replace() { return mockReplace; },
    get back() { return mockBack; },
    get canGoBack() { return mockCanGoBack; },
  },
}));

jest.mock('@/features/assistant/hooks/use-above-assistant-launcher-position', () => ({
  useAboveAssistantLauncherPosition: () => ({ bottom: 18, right: 18 }),
}));

jest.mock('@/features/promotions/components/top-banner', () => ({
  TopBanner: () => null,
}));

const mockMissingResourceRedirect = jest.fn();
jest.mock('@/features/seo-redirect/components/missing-resource-redirect', () => ({
  MissingResourceRedirect: (props: { webPath: string; queryString?: string }) => {
    mockMissingResourceRedirect(props);
    return null;
  },
}));

jest.mock('@/features/product/api/product.queries', () => ({
  useInfiniteSearchProductsQuery: jest.fn(),
}));

jest.mock('@/features/favorite/api/favorite.queries', () => {
  const { useFavoriteStore } = require('@/features/favorite/store/use-favorite-store');
  return {
    useToggleFavorite: (product: any) => {
      const isFavorite = useFavoriteStore((state: any) => state.isFavorite(product?.id ?? ''));
      const toggleFavorite = () => {
        if (isFavorite) {
          useFavoriteStore.getState().removeFavorite(product.id);
        } else {
          useFavoriteStore.getState().addFavorite(product.id);
        }
      };
      return {
        isFavorite,
        toggleFavorite,
        isPending: false,
      };
    },
  };
});

const mockProducts = [
  {
    id: 'product-1',
    title: 'Test Product 1',
    slug: 'test-product-1',
    price: 150,
    originalPrice: 200,
    currency: 'TRY',
    imageUrl: 'https://example.com/p1.png',
    brand: 'Test Brand',
    rating: 4.5,
    reviewCount: 20,
    shippingLabel: 'Fast shipping',
    category: 'Elbise',
    videoPath: 'https://example.com/product-1-video.mp4',
    sizes: [
      { name: 'S', hasStock: true },
      { name: 'M', hasStock: false },
    ],
  },
  {
    id: 'product-2',
    title: 'Test Product 2',
    slug: 'test-product-2',
    price: 300,
    currency: 'TRY',
    imageUrl: 'https://example.com/p2.png',
    brand: 'Another Brand',
    rating: 4.8,
    reviewCount: 35,
    shippingLabel: 'Free shipping',
    category: 'Elbise',
    sizes: [
      { name: 'L', hasStock: true },
    ],
  },
];

const mockCategory = {
  id: 40,
  name: 'Elbise',
  slug: 'elbise',
  description: 'Nice dresses',
  seo_title: 'Elbise Modelleri',
  seo_description: 'Elbise Modelleri ve Fiyatları',
  children: [
    { id: 41, parent_id: 40, name: 'Mini Elbise', slug: 'mini-elbise' },
    { id: 42, parent_id: 40, name: 'Midi Elbise', slug: 'midi-elbise' },
  ],
};

const mockAvailableFilters = {
  productCategories: [
    { id: 100, name: 'KADIN', slug: 'kadin', productCount: 1609, parentId: null },
    { id: 101, name: 'Kadın Alt Giyim', slug: 'kadin-alt-giyim', productCount: 398, parentId: 100 },
  ],
  categoryChildren: [],
  colors: [
    { id: 1, name: 'Kırmızı', hex: '#ff0000', productCount: 5 },
    { id: 2, name: 'Mavi', hex: '#0000ff', productCount: 10 },
  ],
  variants: [
    { id: 10, name: 'S', parentId: 0, productCount: 4 },
    { id: 11, name: 'M', parentId: 0, productCount: 8 },
  ],
  properties: [
    { id: 21, name: 'Var', parentId: 20, parentName: 'Aksesuar', productCount: 3 },
  ],
  priceRanges: [
    { label: '0 - 100 TL', min: 0, max: 100 },
    { label: '100 - 250 TL', min: 100, max: 250 },
  ],
  useProductCategoryFilters: true,
};

describe('ProductListScreen', () => {
  const mockFetchNextPage = jest.fn();
  const mockRefetch = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useInfiniteSearchProductsQuery as jest.Mock).mockReturnValue({
      data: {
        pages: [
          {
            products: mockProducts,
            category: mockCategory,
            subcategories: [
              { id: 41, name: 'Mini Elbise', slug: 'mini-elbise' },
              { id: 42, name: 'Midi Elbise', slug: 'midi-elbise' },
            ],
            availableFilters: mockAvailableFilters,
            pagination: { current_page: 1, last_page: 2, total: 4, per_page: 2 },
          },
        ],
      },
      isPending: false,
      isError: false,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: true,
      isFetchingNextPage: false,
    });
  });

  it('shows the subcategories under the header and opens the tapped one', () => {
    // Web mobilde başlığın altındaki alt kategoriler uygulamada da görünmeli.
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    expect(screen.getByTestId('subcategory-strip')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Midi Elbise kategorisine git'));

    expect(mockPush).toHaveBeenCalledWith('/kategori/midi-elbise?c=42');
  });

  it('applies the sorting and filters that arrived with the deep link', () => {
    // Paylaşılan liste linkindeki seçimler ekrana taşınmazsa kullanıcı
    // sıralanmamış/filtrelenmemiş listeyi görür.
    renderWithTamagui(
      <ProductListScreen
        categoryId={147}
        initialFilters={{
          colors: 'siyah',
          maxPrice: '900',
          minPrice: '100',
          priceRange: '100-900',
          productCategories: '11',
          propertyIds: '5',
          sorting: '4',
          variants: '38',
        }}
        slug="haydigiy-butik"
      />,
    );

    expect(useInfiniteSearchProductsQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        c: 147,
        colors: 'siyah',
        max_price: '900',
        min_price: '100',
        price_range: '100-900',
        product_categories: '11',
        property_ids: '5',
        sorting: '4',
        variants: '38',
      }),
    );
  });

  it('opens a shared search link with the query applied', () => {
    renderWithTamagui(<ProductListScreen searchQuery="55041.1397" slug="search" />);

    expect(useInfiniteSearchProductsQuery).toHaveBeenCalledWith(
      expect.objectContaining({ q: '55041.1397' }),
    );
  });

  it('titles a search listing with the Turkish title-cased query, like the web', () => {
    // Web e213dccb7/e3e9620b9: ham sorgu yerine "Işıklı Pijama" için sonuçlar.
    (useInfiniteSearchProductsQuery as jest.Mock).mockReturnValue({
      data: {
        pages: [
          {
            products: mockProducts,
            category: undefined,
            availableFilters: mockAvailableFilters,
            pagination: { current_page: 1, last_page: 1, total: 2, per_page: 20 },
          },
        ],
      },
      isPending: false,
      isError: false,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: false,
      isFetchingNextPage: false,
    });

    renderWithTamagui(<ProductListScreen searchQuery="ışıklı pijama" slug="search" />);

    expect(screen.getByText('"Işıklı Pijama" için sonuçlar')).toBeTruthy();
    expect(screen.queryByText('ışıklı pijama')).toBeNull();
  });

  it('opens a supplier listing with the supplier code and the generic title', () => {
    (useInfiniteSearchProductsQuery as jest.Mock).mockReturnValue({
      data: {
        pages: [
          {
            products: mockProducts,
            category: null,
            availableFilters: mockAvailableFilters,
            pagination: { current_page: 1, last_page: 1, total: 2, per_page: 20 },
          },
        ],
      },
      isPending: false,
      isError: false,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: false,
      isFetchingNextPage: false,
    });

    renderWithTamagui(
      <ProductListScreen initialFilters={{ sorting: '4' }} slug="s/123" supplierCode="123" />,
    );

    expect(useInfiniteSearchProductsQuery).toHaveBeenCalledWith(
      expect.objectContaining({ s: '123', sorting: '4', c: undefined, q: undefined }),
    );
    expect(screen.getByText('Ürünler')).toBeTruthy();
  });

  it('titles a menu-based listing with the menu item name', () => {
    (useInfiniteSearchProductsQuery as jest.Mock).mockReturnValue({
      data: {
        pages: [
          {
            products: mockProducts,
            category: null,
            menuItemName: 'Çok Satanlar',
            availableFilters: mockAvailableFilters,
            pagination: { current_page: 1, last_page: 1, total: 2, per_page: 20 },
          },
        ],
      },
      isPending: false,
      isError: false,
      refetch: mockRefetch,
      fetchNextPage: mockFetchNextPage,
      hasNextPage: false,
      isFetchingNextPage: false,
    });

    renderWithTamagui(<ProductListScreen menuUrl="cok-satanlar" slug="cok-satanlar" />);

    expect(useInfiniteSearchProductsQuery).toHaveBeenCalledWith(
      expect.objectContaining({ menu_url: 'cok-satanlar' }),
    );
    expect(screen.getByText('Çok Satanlar')).toBeTruthy();
  });

  it('starts with no filters when the link carries none', () => {
    renderWithTamagui(<ProductListScreen categoryId={40} slug="elbise" />);

    expect(useInfiniteSearchProductsQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        colors: undefined,
        sorting: '',
        variants: undefined,
      }),
    );
  });

  it('renders loading state when pending', () => {
    (useInfiniteSearchProductsQuery as jest.Mock).mockReturnValue({
      isPending: true,
    });

    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);
    expect(screen.getByText('Ürünler yükleniyor...')).toBeTruthy();
  });

  it('keeps the filter bar fixed above the list instead of scrolling with it', () => {
    // Ürünler henüz yokken de çubuk duruyorsa listenin başlığı değil, listenin
    // üstünde sabit duran bir eleman demektir.
    (useInfiniteSearchProductsQuery as jest.Mock).mockReturnValue({
      isPending: true,
    });

    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    expect(screen.getByTestId('product-filter-bar')).toBeTruthy();
    expect(screen.getByText('Sırala')).toBeTruthy();
  });

  it('renders error state when fetch fails', () => {
    (useInfiniteSearchProductsQuery as jest.Mock).mockReturnValue({
      isError: true,
      refetch: mockRefetch,
    });

    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);
    expect(screen.getByText('Ürünler Yüklenemedi')).toBeTruthy();

    fireEvent.press(screen.getByText('Tekrar Dene'));
    expect(mockRefetch).toHaveBeenCalled();
  });

  it('resolves the SEO redirect of a removed category from its web address', () => {
    (useInfiniteSearchProductsQuery as jest.Mock).mockReturnValue({
      error: { isAxiosError: true, response: { status: 404 } },
      isError: true,
      isPending: false,
    });

    renderWithTamagui(<ProductListScreen slug="kolye-kupe-bileklik" categoryId={216} />);

    expect(mockMissingResourceRedirect).toHaveBeenCalledWith({
      queryString: 'c=216',
      webPath: '/kolye-kupe-bileklik',
    });
    expect(screen.queryByText('Ürünler Yüklenemedi')).toBeNull();
  });

  it('renders product feed correctly on successful load', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    // Header title
    expect(screen.getAllByText('Elbise').length).toBeGreaterThan(0);

    // API-driven quick filter shortcuts
    expect(screen.getByText('Kategori')).toBeTruthy();

    // Sorting & Filtering live in one fixed bar above the list
    expect(screen.getByTestId('product-filter-bar')).toBeTruthy();
    expect(screen.getByText('Sırala')).toBeTruthy();
    expect(screen.getAllByText('Filtrele')[0]).toBeTruthy();

    // Product cards inside grid
    expect(screen.getByText('Test Product 1')).toBeTruthy();
    expect(screen.getByText('Test Product 2')).toBeTruthy();
  });

  it('opens sort sheet when sort button is pressed', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    fireEvent.press(screen.getByLabelText('Sıralama seçenekleri'));

    // Check if Sort Sheet elements render
    expect(screen.getByText('Sıralama')).toBeTruthy();
    expect(screen.getByText('Fiyata Göre Azalan')).toBeTruthy();
    expect(screen.getByText('En çok satanlar')).toBeTruthy();
    expect(screen.getByText('En çok favoriye eklenenler')).toBeTruthy();
  });

  it('opens the full-screen filter when filter button is pressed', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    fireEvent.press(screen.getAllByText('Filtrele')[0]);

    expect(screen.getAllByText('Filtrele').length).toBeGreaterThan(1);
    expect(screen.getByText('Kategoriler')).toBeTruthy();
    expect(screen.getByText('Fiyat Aralığı')).toBeTruthy();
    expect(screen.getAllByText('Renk').length).toBeGreaterThan(1);
    expect(screen.getAllByText('Beden').length).toBeGreaterThan(1);
  });

  it('navigates to product detail screen when product card is pressed', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    fireEvent.press(screen.getByText('Test Product 1'));
    // Navigates by slug (skips the id→slug round-trip) and passes preview
    // params so the detail screen renders immediately.
    expect(mockPush).toHaveBeenCalledWith(
      expect.objectContaining({
        pathname: '/product/[id]',
        params: expect.objectContaining({ id: 'test-product-1', title: 'Test Product 1' }),
      }),
    );
  });

  it('opens product video inside a modal from the product card video button', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    fireEvent.press(screen.getByLabelText('Test Product 1 videosunu aç'));

    expect(mockPush).not.toHaveBeenCalled();
    expect(screen.getByTestId('product-video-modal')).toBeTruthy();
    expect(screen.getByTestId('product-carousel-video')).toBeTruthy();
  });

  it('selects multiple categories (parent and child) without hiding the others', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    fireEvent.press(screen.getByText('Kategori'));

    // Both a parent and its child are selectable checkboxes
    expect(screen.getByLabelText('KADIN kategori filtresi')).toBeTruthy();
    expect(screen.getByLabelText('Kadın Alt Giyim kategori filtresi')).toBeTruthy();

    // Selecting a parent toggles selection (does not collapse/hide its children)
    fireEvent.press(screen.getByLabelText('KADIN kategori filtresi'));
    expect(screen.getByLabelText('KADIN kategori filtresi').props.accessibilityState.checked).toBe(true);
    expect(screen.getByLabelText('Kadın Alt Giyim kategori filtresi')).toBeTruthy();

    // A second category can also be selected at the same time (multi-select)
    fireEvent.press(screen.getByLabelText('Kadın Alt Giyim kategori filtresi'));
    expect(screen.getByLabelText('KADIN kategori filtresi').props.accessibilityState.checked).toBe(true);
    expect(screen.getByLabelText('Kadın Alt Giyim kategori filtresi').props.accessibilityState.checked).toBe(true);
  });

  it('fetches the filtered list only after Onayla in the full-screen filter', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    fireEvent.press(screen.getAllByText('Filtrele')[0]);
    fireEvent.press(screen.getByLabelText('Beden filtresini aç'));
    fireEvent.press(screen.getByLabelText('S beden filtresi'));
    expect(useInfiniteSearchProductsQuery).not.toHaveBeenCalledWith(expect.objectContaining({ variants: '10' }));

    fireEvent.press(screen.getByText('Onayla'));
    expect(useInfiniteSearchProductsQuery).toHaveBeenLastCalledWith(expect.objectContaining({ c: 40, variants: '10' }));
    expect(screen.queryByTestId('filter-modal-section')).toBeNull();
  });

  it('opens the matching list when quick-filter pills are pressed', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    // Press Renk pill
    fireEvent.press(screen.getAllByText('Renk')[0]);
    expect(screen.getByPlaceholderText('Renk Ara')).toBeTruthy();
    expect(screen.getByText('Kırmızı')).toBeTruthy();
  });

  it('closes the quick filter dropdown when tapping outside of it', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    fireEvent.press(screen.getAllByText('Renk')[0]);
    expect(screen.getByPlaceholderText('Renk Ara')).toBeTruthy();

    fireEvent.press(screen.getByLabelText('Filtre listesini kapat'));

    expect(screen.queryByPlaceholderText('Renk Ara')).toBeNull();
  });

  it('applies the quick filter dropdown with Onayla and closes it', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    fireEvent.press(screen.getAllByText('Renk')[0]);
    fireEvent.press(screen.getByLabelText('Kırmızı renk filtresi'));
    expect(useInfiniteSearchProductsQuery).not.toHaveBeenCalledWith(expect.objectContaining({ colors: '1' }));

    fireEvent.press(screen.getByText('Onayla'));
    expect(useInfiniteSearchProductsQuery).toHaveBeenLastCalledWith(expect.objectContaining({ colors: '1' }));
    expect(screen.queryByPlaceholderText('Renk Ara')).toBeNull();
  });

  // Kısayol bedeni hemen uygular; açık kalan listedeki taslak onu Onayla'da eski bedenle ezerdi.
  it('closes the open quick filter list when a size shortcut is applied', () => {
    renderWithTamagui(<ProductListScreen slug="beden-indirimli-urunler" categoryId={266} />);

    fireEvent.press(screen.getAllByText('Beden')[0]);
    fireEvent.press(screen.getByLabelText('M beden filtresi'));
    fireEvent.press(screen.getByText('S Beden'));

    expect(screen.queryByTestId('quick-filter-panel')).toBeNull();
    expect(useInfiniteSearchProductsQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ variants: '256,234,31' }),
    );
  });

  describe('popularity lists (best)', () => {
    it('lists by the chosen popularity and swaps the shortcut chips for the three lists', () => {
      renderWithTamagui(<ProductListScreen best="sales" categoryId={40} slug="elbise" />);

      expect(useInfiniteSearchProductsQuery).toHaveBeenCalledWith(expect.objectContaining({ c: 40, best: 'sales' }));
      expect(screen.getByTestId('best-listing-tabs')).toBeTruthy();
      expect(screen.queryByLabelText('Beden filtresi')).toBeNull();
      expect(screen.getByLabelText('Sıralama seçenekleri')).toBeTruthy();
    });

    it('switches to another list with only the category and the list', () => {
      renderWithTamagui(<ProductListScreen best="sales" categoryId={40} slug="elbise" />);

      fireEvent.press(screen.getByRole('button', { name: 'En Çok Ziyaret Edilenler' }));

      expect(mockReplace).toHaveBeenCalledWith('/kategori/elbise?c=40&best=views');
    });

    it('opens a product with the list so its ranking badge matches', () => {
      renderWithTamagui(<ProductListScreen best="favorites" categoryId={40} slug="elbise" />);

      fireEvent.press(screen.getByText('Test Product 1'));

      expect(mockPush).toHaveBeenCalledWith(
        expect.objectContaining({ params: expect.objectContaining({ id: 'test-product-1', best: 'favorites' }) }),
      );
    });

    it('keeps the shortcut chips and no list row on a normal listing', () => {
      renderWithTamagui(<ProductListScreen categoryId={40} slug="elbise" />);

      expect(screen.queryByTestId('best-listing-tabs')).toBeNull();
      expect(screen.getByLabelText('Beden filtresi')).toBeTruthy();
    });
  });

  describe('Kombin and Fırsat product filters', () => {
    /** beforeEach'teki başarılı yanıtı, listenin sunduğu özel filtre bayraklarıyla yeniden kurar. */
    function mockSpecialFilterOffer(offer: { hasCombinationProduct: boolean; hasOpportunityPackage: boolean }) {
      const mocked = useInfiniteSearchProductsQuery as jest.Mock;
      const current = mocked();
      mocked.mockClear();
      mocked.mockReturnValue({
        ...current,
        data: {
          pages: [{ ...current.data.pages[0], availableFilters: { ...mockAvailableFilters, ...offer } }],
        },
      });
    }

    function lastQueryFilters() {
      const calls = (useInfiniteSearchProductsQuery as jest.Mock).mock.calls;
      return calls[calls.length - 1][0];
    }

    it('shows only the special filters the listing offers and toggles them from the bar', () => {
      mockSpecialFilterOffer({ hasCombinationProduct: true, hasOpportunityPackage: false });
      renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

      expect(screen.queryByLabelText('Fırsat Ürünleri filtresi')).toBeNull();
      fireEvent.press(screen.getByLabelText('Kombin Ürünleri filtresi'));
      expect(lastQueryFilters()).toEqual(expect.objectContaining({ c: 40, has_combination_product: '1' }));

      fireEvent.press(screen.getByLabelText('Kombin Ürünleri filtresi'));
      expect(lastQueryFilters().has_combination_product).toBeUndefined();
    });

    it('applies a special filter from its switch in the full-screen filter', () => {
      mockSpecialFilterOffer({ hasCombinationProduct: true, hasOpportunityPackage: true });
      renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

      fireEvent.press(screen.getAllByText('Filtrele')[0]);
      fireEvent.press(screen.getByRole('switch', { name: 'Fırsat Ürünleri' }));
      fireEvent.press(screen.getByText('Onayla'));

      expect(lastQueryFilters()).toEqual(expect.objectContaining({ has_opportunity_package: '1' }));
    });

    it('applies a special filter that arrived with the deep link and keeps its chip', () => {
      mockSpecialFilterOffer({ hasCombinationProduct: false, hasOpportunityPackage: false });
      renderWithTamagui(
        <ProductListScreen categoryId={40} initialFilters={{ hasOpportunityPackage: true }} slug="elbise" />,
      );

      expect(lastQueryFilters()).toEqual(expect.objectContaining({ has_opportunity_package: '1' }));
      // Seçili filtre, liste bayrağı düşse de kaldırılabilsin diye çubukta kalır.
      expect(screen.getByLabelText('Fırsat Ürünleri filtresi')).toBeTruthy();
    });
  });

  it('renders price options from API-provided price ranges', () => {
    renderWithTamagui(<ProductListScreen slug="elbise" categoryId={40} />);

    fireEvent.press(screen.getByText('Fiyat'));

    expect(screen.getByPlaceholderText('Fiyat Ara')).toBeTruthy();
    expect(screen.getByText('0 - 100 TL')).toBeTruthy();
    expect(screen.getByText('100 - 250 TL')).toBeTruthy();
  });
});
