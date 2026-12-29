import { BundleItem, BundleSummary } from '@/types/bundle.types';

export type ProductSize = {
  name: string;
  /** Ürüne özel beden etiketi (ör. 27 bedenine "S"); ekranda "27(S)" olarak gösterilir. */
  label?: string;
  hasStock: boolean;
  /** Bedene özel fiyat; boş ya da `0` ise ürünün varsayılan fiyatı geçerlidir. */
  price?: number;
};

export type FeatureIcon = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  descriptionBgColor?: string | null;
  assetUrl: string;
  positionHint?: string | null;
  displayOrder?: number | null;
  sortOrder?: number | null;
  position?: string | null;
};

export type FilterColor = {
  id: number;
  name: string;
  hex: string | null;
  productCount?: number;
};

export type FilterVariant = {
  id: number;
  name: string;
  parentId?: number;
  productCount?: number;
};

export type FilterProperty = {
  id: number;
  name: string;
  parentId: number | null;
  parentName: string | null;
  productCount?: number;
};

export type FilterPriceRange = {
  label: string;
  min: number;
  max: number | null;
};

export type FilterCategory = {
  id: number;
  name: string;
  slug: string;
  productCount?: number;
  parentId?: number | null;
};

/** Kategori listesinin üstündeki şeritte gösterilen, dokununca listesi açılan alt kategori. */
export type ProductSubcategory = {
  id: number;
  name: string;
  slug: string;
};

export type ProductAvailableFilters = {
  colors: FilterColor[];
  variants: FilterVariant[];
  properties: FilterProperty[];
  priceRanges: FilterPriceRange[];
  productCategories: FilterCategory[];
  categoryChildren: FilterCategory[];
  useProductCategoryFilters: boolean;
  /** "Kombin Ürünleri" filtresi bu listede sunulur mu? */
  hasCombinationProduct: boolean;
  /** "Fırsat Ürünleri" filtresi bu listede sunulur mu? */
  hasOpportunityPackage: boolean;
};

export type QuickFilterValue = {
  id: number;
  name: string;
};

/**
 * Curated per-category filter shortcut group (`/quick-filter/{categoryId}`),
 * e.g. "Yaka Tipi" with its values. Value ids are property ids and toggle the
 * same `property_ids` list as the full-screen filter.
 */
export type QuickFilterGroup = {
  id: number;
  name: string;
  values: QuickFilterValue[];
};

export type ProductReview = {
  id: string;
  rating: number;
  comment: string;
  photo?: string | null;
  userName: string;
  userSurname?: string;
  createdAt: string;
};

export type ProductQuestion = {
  id: string;
  question: string;
  reply?: string;
  userName: string;
  createdAt: string;
};

export type SimilarProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  imageUrl: string;
  hasStock: boolean;
};

/** A sibling color variant of a product (each color is its own product). */
export type ProductColorOption = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  price: number;
  isStock?: boolean;
};

export type PopularProduct = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  price: number | null;
};

export type ProductVariant = {
  id: string;
  name: string;
  name2?: string | null;
  /** Ürüne özel beden etiketi (ör. 27 bedenine "S"); ekranda "27(S)" olarak gösterilir. */
  label?: string;
  quantity: number;
  /** Bedene özel fiyat; `0` ise bedenin kendi fiyatı yoktur ve ürünün fiyatı geçerlidir. */
  price: number;
  /** Bu beden seçilince görülen toplam indirim (TL). Kuralı backend'dedir; indirim yoksa `undefined`. */
  discountAmount?: number;
  hasStock: boolean;
  /**
   * Product-variant pivot id (`product_variant.id`); this is the `variant_id` the cart and
   * stock notification APIs expect. `undefined` when the response carries no pivot.
   */
  pivotId?: string;
};

export type ProductModel = {
  height?: string;
  weight?: string;
  chest?: string;
  waist?: string;
  hip?: string;
  model_body?: string;
};

export type ProductVariantOnModel = {
  name?: string;
};

/** Bir bedene ait tek ölçü (ör. "Göğüs" → "88 cm"). */
export type SizeMeasurementEntry = {
  /** Kolonları eşlemek için kararlı anahtar (`property_id`, yoksa ölçü adı). */
  key: string;
  name: string;
  value: string;
};

/** Bir bedenin ölçü seti; ürün `properties` alanından ayrı gelir. */
export type SizeMeasurement = {
  sizeName: string;
  measurements: SizeMeasurementEntry[];
};

export type Product = {
  badge?: string;
  brand: string;
  category: string;
  categories?: string[];
  categorySlug?: string;
  categoryId?: number;
  /** Ürünün kendi renk adı (`color.name` / `color_name`); Insider `color` alanını besler. */
  color?: string;
  currency: 'TRY';
  description: string;
  id: string;
  imageUrl: string;
  originalPrice?: number;
  price: number;
  /** Backend indirim bayrağı (`has_discount`); indirimli fiyat düzenini açar. */
  hasDiscount?: boolean;
  /** İndirim yüzdesi (`discount_rate`) — ör. 20 → "-%20". */
  discountRate?: number;
  /** İndirim öncesi fiyat (`first_price`); `price` üstünde üstü çizili gösterilir. */
  firstPrice?: number;
  rating: number;
  reviewCount: number;
  /** Total Q&A count from the API (`questions_count`), not the embedded subset length. */
  questionsCount?: number;
  sellerName: string;
  shippingLabel: string;
  slug: string;
  title: string;
  is_favorite?: boolean;
  isFavorite?: boolean;
  sizes?: ProductSize[];
  hasStock?: boolean;
  images?: string[];
  /**
   * Detay görsellerinin yüksek çözünürlüklü (`large`) sürümleri; `images` ile aynı sırada.
   * Yalnızca detay cevabından gelir: taşıyıcı önce `images`teki orta boy (liste) görseli
   * gösterir, bu sürüm yüklenince üstüne yumuşakça geçer (web `highResLoaded`).
   */
  largeImages?: string[];
  otherColors?: ProductColorOption[];
  videoPath?: string | null;
  featureIcons?: FeatureIcon[];
  /**
   * Sıralama rozeti metni (`ranking_text`) — ör. "Bu hafta en çok satan 3. ürün".
   * Özellik açıklamalarıyla aynı ticker'da, en son sırada döner.
   */
  rankingText?: string | null;
  /** Rozetin bağlandığı web listesi (`ranking_url`); rozet yalnızca ikisi de varken tıklanır. */
  rankingUrl?: string | null;
  variants?: ProductVariant[];
  reviews?: ProductReview[];
  questions?: ProductQuestion[];
  similarProducts?: SimilarProduct[];
  stockCode?: string;
  cartCount?: number;
  favoritesCount?: number;
  totalQuantity?: number;
  isApprovedForSale?: boolean;
  properties?: { name: string; value: string }[];
  sizeMeasurements?: SizeMeasurement[];
  model?: ProductModel | null;
  variantOnModel?: ProductVariantOnModel | null;
  /**
   * Ürün sayfası açılmadan önce 18 yaş onayı istenir mi? Kararı backend verir ve yalnız detay
   * cevabında gönderir (`requires_age_verification`).
   */
  requiresAgeVerification?: boolean;
  /**
   * Ürün bir paket (bundle) mi? Bundle listede normal ürün gibi görünür ama detayda
   * paketteki HER ürün için ayrı beden seçilir ve sepete bundle ucundan eklenir.
   */
  isBundle?: boolean;
  /** Paketteki ürünler — yalnızca `isBundle` true iken dolu. */
  bundleItems?: BundleItem[];
  /** Paket fiyat/satılabilirlik özeti — yalnızca `isBundle` true iken dolu. */
  bundleSummary?: BundleSummary;
  /**
   * Paketteki ürünlerin tekil fiyat toplamı ("ayrı ayrı alsan"). Liste/arama/favori
   * cevaplarından gelir (`regular_price`) ve yalnızca `isBundle` true iken doludur;
   * liste kartı paket kazancını bununla `price` arasındaki farktan gösterir.
   */
  bundleItemsTotal?: number;
};
