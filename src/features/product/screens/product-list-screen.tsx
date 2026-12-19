import { useRef, useState } from 'react';
import { RefreshControl } from 'react-native';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { Spinner, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { useRouter } from 'expo-router';
import { FlashList, type FlashListRef } from '@shopify/flash-list';

import { AppScreen, EmptyState, SCROLL_TO_TOP_BUTTON_SIZE, ScrollToTopButton } from '@/components/ui';
import { useAboveAssistantLauncherPosition } from '@/features/assistant/hooks/use-above-assistant-launcher-position';
import { ProductCard } from '@/features/product/components/product-card';
import { useCartCount } from '@/features/cart/api/cart.queries';
import { CartCampaignBanner } from '@/features/cart/components/cart-campaign-banner';
import { useInfiniteSearchProductsQuery } from '@/features/product/api/product.queries';
import { useQuickFiltersQuery } from '@/features/product/api/quick-filter.queries';
import { useStableCategoryOptions } from '@/features/product/hooks/use-stable-category-options';
import { useSizeShortcutFilter } from '@/features/product/hooks/use-size-shortcut-filter';
import { useProductListingFilters } from '@/features/product/hooks/use-product-listing-filters';
import { useTrackListingPageView } from '@/features/insider/hooks/use-insider-page-tracking';
import {
  useTrackAnalyticsCategoryView,
  useTrackAnalyticsSearch,
} from '@/features/analytics/hooks/use-analytics-commerce-tracking';
import { BRAND_COLOR } from '@/lib/theme/colors';
import { Product, ProductSubcategory } from '@/types/product.types';
import { SortSheet } from '../components/sort-sheet';
import { FilterModal } from '../components/filters/filter-modal';
import { ColorVariantsSheet } from '../components/color-variants-sheet';
import { QuickFilterDropdown } from '../components/quick-filter-dropdown';
import { PRODUCT_FILTER_BAR_HEIGHT, ProductFilterBar } from '../components/product-filter-bar';
import { ProductVideoModal } from '../components/product-video-modal';
import { ProductListHeader } from '../components/product-list-header';
import { SUBCATEGORY_STRIP_HEIGHT, SubcategoryStrip } from '../components/subcategory-strip';
import { BEST_LISTING_TABS_HEIGHT, BestListingTabs } from '../components/best-listing-tabs';
import { buildBestListingRoute, buildProductListingContext, type BestListingValue } from '../utils/best-listing';
import { resolveColorVariantTarget } from '../utils/color-variant-route';
import { buildProductDetailRoute } from '../utils/product-detail-route';
import type { FilterSectionKey } from '../utils/filter-sections';
import { ProductListingFilters } from '../utils/listing-deep-link-params';
import { buildListingWebLocation } from '../utils/listing-web-location';
import { getSpecialProductFilters } from '../utils/special-product-filters';
import { MissingResourceRedirect } from '@/features/seo-redirect/components/missing-resource-redirect';
import { isMissingResourceApiError } from '@/utils/api-error';
import { formatSearchResultsHeading } from '@/utils/format-search-heading';

interface ProductListScreenProps {
  slug: string;
  /**
   * Popülerlik listesi (web `best`): kısayol çiplerinin yerine üç liste çipi
   * çıkar, ürünler o sıralamayla gelir ve detaya aynı liste taşınır.
   */
  best?: BestListingValue;
  categoryId?: number;
  searchQuery?: string;
  /** Tedarikçi listesi (web `/s/{kod}`); API'ye `s` olarak gider. */
  supplierCode?: string;
  /** Menü tabanlı liste (web `/cok-satanlar` vb.); API'ye `menu_url` olarak gider. */
  menuUrl?: string;
  /**
   * Derin bağlantıdan gelen sıralama/filtre seçimleri. Ekran durumunu yalnızca
   * başlatır; sonrasında kullanıcının sayfa içindeki seçimleri geçerlidir.
   */
  initialFilters?: ProductListingFilters;
}

/** Bu kadar piksel kaydırıldıktan sonra "başa dön" butonu görünür. */
const SCROLL_TO_TOP_THRESHOLD = 400;

export function ProductListScreen({
  slug,
  best,
  categoryId,
  searchQuery,
  supplierCode,
  menuUrl,
  initialFilters,
}: ProductListScreenProps) {
  const router = useRouter();
  const listRef = useRef<FlashListRef<Product>>(null);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  // "Başa dön" düğmesi sağ-alttaki "Haydi Asistan" düğmesiyle çakışmasın: asistan görünürken üstüne çıkar.
  const scrollToTopPosition = useAboveAssistantLauncherPosition(SCROLL_TO_TOP_BUTTON_SIZE);

  // Cart integration — badge count derives from the hydrated cart store.
  const cartCount = useCartCount();

  // Filters & Sorting state — derin bağlantı seçimleriyle başlar, sonra ekran yönetir.
  const listingFilters = useProductListingFilters(initialFilters);
  const { sorting, setSorting, values: filterValues, activeFiltersCount } = listingFilters;

  // Overlay sheets open/close state
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [quickFilterSection, setQuickFilterSection] = useState<FilterSectionKey | null>(null);

  // Active Color Selection state
  const [activeColorProduct, setActiveColorProduct] = useState<Product | null>(null);
  const [isColorSheetOpen, setIsColorSheetOpen] = useState(false);
  const [activeVideoProduct, setActiveVideoProduct] = useState<Product | null>(null);

  // Selecting a color opens that color's product detail screen, mirroring the web
  // app and the product detail screen's own color picker. Falls back to the active
  // product's slug when a variant has no slug of its own.
  const handleSelectColorVariant = (variant: {
    id: string;
    name: string;
    slug: string;
    imageUrl: string;
    price: number;
  }) => {
    const target = resolveColorVariantTarget(variant, activeColorProduct?.slug);
    if (!target) return;
    router.push(`/product/${target}` as any);
  };

  // TanStack Infinite Query
  const filters = {
    c: categoryId,
    s: supplierCode,
    menu_url: menuUrl,
    q: searchQuery,
    best,
    ...filterValues,
    sorting,
  };

  const {
    data,
    error,
    isPending,
    isError,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteSearchProductsQuery(filters);

  // Extract products list and metadata
  const products = data ? data.pages.flatMap((page) => page.products) : [];
  const firstPage = data?.pages[0];
  const categoryDetails = firstPage?.category;
  const subcategories = firstPage?.subcategories ?? [];
  // Web ile aynı öncelik: kategori adı > menü adı > Türkçe başlık biçimli arama
  // sorgusu > "Ürünler" (tedarikçi listesi de bu son başlığı kullanır).
  const listTitle =
    categoryDetails?.name ||
    firstPage?.menuItemName ||
    formatSearchResultsHeading(searchQuery) ||
    'Ürünler';

  // Insider "kategori görüntüleme": only real category listings count, search
  // results (q) are not a category page.
  useTrackListingPageView(
    !searchQuery && categoryDetails?.name ? [categoryDetails.name] : null,
  );

  // Aynı ayrım analytics tarafında da geçerli: arama sonucu kategori ziyareti
  // değildir, bu yüzden iki event ayrı koşullara bağlı.
  useTrackAnalyticsCategoryView(
    searchQuery ? null : (categoryId ?? categoryDetails?.id ?? null),
    categoryDetails?.name,
  );
  useTrackAnalyticsSearch(searchQuery, firstPage?.pagination.total, !isPending);
  const availableFilters = useStableCategoryOptions(
    firstPage?.availableFilters,
    Boolean(filterValues.product_categories),
  );
  const specialFilters = getSpecialProductFilters(availableFilters, filterValues);
  const categoryFilterOptions =
    (availableFilters?.productCategories.length ?? 0) + (availableFilters?.categoryChildren.length ?? 0);

  // Curated shortcut groups (web parity). Deep links may omit `c`, so fall back
  // to the id resolved by the search response. The row is a non-blocking
  // enhancement: while loading or on error it simply stays hidden.
  const quickFiltersQuery = useQuickFiltersQuery(categoryId ?? categoryDetails?.id);
  const quickFilterGroups = quickFiltersQuery.data ?? [];
  const sizeShortcuts = useSizeShortcutFilter(
    categoryId ?? categoryDetails?.id,
    filterValues.variants,
    (variants) => {
      // Beden kısayolu hemen uygular; açık listedeki taslak onu Onayla'da eski bedenle ezmesin.
      setQuickFilterSection(null);
      listingFilters.setVariants(variants);
    },
  );

  // Kaldırılan ya da panelden yönlendirilen kategori: SEO kuralı varsa yeni
  // listeye, yoksa 404 ekranına gidilir.
  if (isMissingResourceApiError(error)) {
    const webLocation = buildListingWebLocation({ slug, categoryId, menuUrl, searchQuery });
    return <MissingResourceRedirect queryString={webLocation.queryString} webPath={webLocation.path} />;
  }

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleCartPress = () => {
    router.push('/cart');
  };

  // Web'deki alt kategori bağlantısıyla aynı hedef: /{slug}?c={id} → /kategori/{slug}?c={id}
  const handleSubcategoryPress = (subcategory: ProductSubcategory) => {
    router.push(`/kategori/${subcategory.slug}?c=${subcategory.id}` as any);
  };

  const handleToggleQuickFilter = (section: FilterSectionKey) => {
    setIsFilterOpen(false);
    setIsSortOpen(false);
    setQuickFilterSection((currentSection) => (currentSection === section ? null : section));
  };

  // Web gibi detaya listenin kategorisi de taşınır (`best` yoksa ikisi de düşer).
  const handleProductPress = (product: Product, imageIndex = 0) => {
    router.push(
      buildProductDetailRoute(product, imageIndex, buildProductListingContext(best, categoryId ?? categoryDetails?.id)),
    );
  };

  // Web gibi listeler arası geçiş yalnız kategori + best taşır; seçimler sıfırlanır.
  const handleBestListingSelect = (value: BestListingValue) => {
    router.replace(buildBestListingRoute(slug, categoryId ?? categoryDetails?.id, value) as any);
  };

  const handleVideoModalOpenChange = (open: boolean) => {
    if (!open) {
      setActiveVideoProduct(null);
    }
  };

  const handleListScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (quickFilterSection !== null) {
      setQuickFilterSection(null);
    }

    const offsetY = event.nativeEvent.contentOffset.y;
    setShowScrollToTop((current) => {
      const next = offsetY > SCROLL_TO_TOP_THRESHOLD;
      return next === current ? current : next;
    });
  };

  const handleScrollToTop = () => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
    setShowScrollToTop(false);
  };

  const customHeader = (
    <ProductListHeader
      cartCount={cartCount}
      onBack={handleBackPress}
      onCartPress={handleCartPress}
      title={listTitle}
    />
  );

  return (
    <AppScreen scrollable={false} header={customHeader} padding={0} gap={0}>
      {/* Alt kategoriler web mobildeki gibi başlığın hemen altında; yoksa çizilmez. */}
      <SubcategoryStrip onSelect={handleSubcategoryPress} subcategories={subcategories} />

      {/* Sıralama + filtreler tek çubukta ve listeden bağımsız: liste kaysa da
          çubuk ekranda sabit kalır. */}
      <ProductFilterBar
        activeFiltersCount={activeFiltersCount}
        categoryFilterOptions={categoryFilterOptions}
        colors={filterValues.colors}
        hideShortcuts={Boolean(best)}
        isSortActive={Boolean(sorting)}
        openSection={quickFilterSection}
        priceRange={filterValues.price_range}
        productCategories={filterValues.product_categories}
        propertyIds={filterValues.property_ids}
        quickFilterGroups={quickFilterGroups}
        sizeShortcuts={sizeShortcuts}
        specialFilters={specialFilters}
        variants={filterValues.variants}
        onFilterPress={() => {
          setQuickFilterSection(null);
          setIsFilterOpen(true);
        }}
        onSortPress={() => {
          setQuickFilterSection(null);
          setIsSortOpen(true);
        }}
        onToggleQuickFilter={handleToggleQuickFilter}
        onToggleSpecialFilter={listingFilters.toggleSpecialFilter}
      />

      {best ? <BestListingTabs onSelect={handleBestListingSelect} value={best} /> : null}

      <QuickFilterDropdown
        activeFilters={filterValues}
        availableFilters={availableFilters}
        onApply={listingFilters.applyFilters}
        onClose={() => setQuickFilterSection(null)}
        quickFilterGroups={quickFilterGroups}
        section={quickFilterSection}
        topOffset={
          PRODUCT_FILTER_BAR_HEIGHT +
          (subcategories.length > 0 ? SUBCATEGORY_STRIP_HEIGHT : 0) +
          (best ? BEST_LISTING_TABS_HEIGHT : 0)
        }
      />

      {/* Initial Page Loading state */}
      {isPending ? (
        <YStack alignItems="center" flex={1} justifyContent="center" gap="$3">
          <Spinner color="$brand" size="large" />
          <Paragraph color="$color10">Ürünler yükleniyor...</Paragraph>
        </YStack>
      ) : null}

      {/* Error state */}
      {isError ? (
        <EmptyState
          actionLabel="Tekrar Dene"
          description="Ürün listesi yüklenirken bir sorun oluştu. Lütfen bağlantınızı kontrol edip tekrar deneyin."
          onActionPress={() => refetch()}
          title="Ürünler Yüklenemedi"
        />
      ) : null}

      {/* Product List Grid */}
      {!isPending && !isError && (
        <YStack flex={1} width="100%">
          <FlashList
            // FlashList v2 enables maintainVisibleContentPosition by default (for
            // chat-like lists); on iOS it intermittently inserts blank space above
            // the header when content height changes (refresh / pagination / header
            // re-measure). This catalog is top-anchored, so disable it. Pair with
            // contentInsetAdjustmentBehavior="never" to stop iOS auto top-insets.
            maintainVisibleContentPosition={{ disabled: true }}
            contentInsetAdjustmentBehavior="never"
            contentContainerStyle={{
              paddingTop: 8,
              paddingBottom: 24,
              paddingHorizontal: 8,
            }}
            data={products}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            numColumns={2}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) {
                fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.5}
            onScroll={handleListScroll}
            ref={listRef}
            scrollEventThrottle={16}
            refreshControl={
              <RefreshControl
                colors={[BRAND_COLOR]}
                onRefresh={refetch}
                refreshing={isFetching && !isFetchingNextPage}
                tintColor={BRAND_COLOR}
              />
            }
            // Kampanya bandı listenin başlığı olarak akar; web'de olduğu gibi
            // listelemenin en üstünde durur ve içerikle birlikte yukarı kayar.
            ListHeaderComponent={<CartCampaignBanner categoryId={categoryId ?? categoryDetails?.id} />}
            ListEmptyComponent={
              <EmptyState
                actionLabel={activeFiltersCount > 0 ? 'Filtreleri Temizle' : undefined}
                description={
                  activeFiltersCount > 0
                    ? 'Seçtiğiniz filtre değerlerine uygun ürün bulunamadı. Filtreleri sıfırlayarak tekrar deneyebilirsiniz.'
                    : 'Bu kategoride henüz sergilenecek ürün bulunmamaktadır.'
                }
                onActionPress={activeFiltersCount > 0 ? listingFilters.resetFilters : undefined}
                title="Ürün Bulunamadı"
              />
            }
            renderItem={({ item }) => (
              <YStack flex={1} padding="$1.5">
                <ProductCard
                  onOpen={(imageIndex) => handleProductPress(item, imageIndex)}
                  onVideoPress={setActiveVideoProduct}
                  product={item}
                  onColorPress={() => {
                    setActiveColorProduct(item);
                    setIsColorSheetOpen(true);
                  }}
                />
              </YStack>
            )}
            ListFooterComponent={
              isFetchingNextPage ? (
                <YStack paddingVertical="$4" alignItems="center" justifyContent="center">
                  <Spinner color="$brand" size="small" />
                </YStack>
              ) : null
            }
          />

          <ScrollToTopButton
            bottom={scrollToTopPosition.bottom}
            onPress={handleScrollToTop}
            right={scrollToTopPosition.right}
            visible={showScrollToTop}
          />
        </YStack>
      )}

      {/* Sorting Sheet */}
      <SortSheet
        open={isSortOpen}
        onOpenChange={setIsSortOpen}
        selectedValue={sorting}
        onSelect={setSorting}
      />

      {/* Full-screen filters */}
      <FilterModal
        activeFilters={filterValues}
        availableFilters={availableFilters}
        onApply={listingFilters.applyFilters}
        onOpenChange={setIsFilterOpen}
        open={isFilterOpen}
      />

      {/* Color Variants Sheet */}
      <ColorVariantsSheet
        open={isColorSheetOpen}
        onOpenChange={setIsColorSheetOpen}
        product={activeColorProduct}
        selectedVariantId={activeColorProduct?.id ?? null}
        onSelectVariant={handleSelectColorVariant}
      />

      {activeVideoProduct?.videoPath ? (
        <ProductVideoModal
          onOpenChange={handleVideoModalOpenChange}
          open={Boolean(activeVideoProduct.videoPath)}
          videoUri={activeVideoProduct.videoPath}
          product={activeVideoProduct}
          onPrimaryCta={() => {
            handleVideoModalOpenChange(false);
            if (activeVideoProduct) {
              handleProductPress(activeVideoProduct);
            }
          }}
        />
      ) : null}
    </AppScreen>
  );
}
