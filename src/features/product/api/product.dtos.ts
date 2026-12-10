export type ProductDto = {
  badge?: string;
  brand_name: string;
  category_name: string;
  currency_code: 'TRY';
  description_text: string;
  id: string;
  image_url: string;
  original_price?: number;
  price: number;
  has_discount?: boolean;
  discount_rate?: number | string;
  first_price?: number | string;
  rating: number;
  review_count: number;
  seller_name: string;
  shipping_label: string;
  slug: string;
  title: string;
};

export type SearchProductColorDto = {
  id: number;
  name?: string;
  slug?: string;
  price?: number | string;
  image?: {
    thumb?: string;
    medium?: string;
    large?: string;
  };
  media?: {
    id?: number;
    thumb?: string;
    medium?: string;
    large?: string;
    product_id?: number;
    path?: {
      thumb?: string;
      medium?: string;
      large?: string;
    };
  };
};

export type ProductFeatureIconDto = {
  id: number;
  name?: string | null;
  slug?: string | null;
  description?: string | null;
  description_bg_color?: string | null;
  asset_path?: string | null;
  asset_url?: string | null;
  asset_type?: string | null;
  display_group?: string | null;
  position_hint?: string | null;
  position?: string | null;
  display_order?: number | null;
  sort_order?: number | null;
  pivot?: {
    position?: string | null;
    display_order?: number | null;
  } | null;
};

export interface SearchProductDto {
  id: number;
  name: string;
  slug: string;
  price: number;
  max_price?: number;
  has_discount?: boolean;
  discount_rate?: number | string;
  first_price?: number | string;
  price_range?: {
    min: number;
    max: number;
  };
  average_rating: number;
  reviews_count: number;
  image_urls?: {
    thumb: string;
    medium: string;
    large: string;
  };
  media?: {
    id: number;
    thumb?: string;
    medium?: string;
    large?: string;
    path?: {
      thumb: string;
      medium: string;
      large: string;
    };
  };
  /** Ürünün kendi rengi; ES kaynaklı arama/liste yanıtlarında iki alan da gelir. */
  color?: { id?: number; name?: string | null; hex?: string | null } | null;
  color_name?: string | null;
  category_names?: string[];
  category_slugs?: string[];
  category_ids?: number[];
  brand_name?: string;
  has_stock?: boolean;
  /** Liste/arama/favori cevaplarında paket ürünü işaretler (detaydaki `is_bundle` ile aynı). */
  is_bundle?: boolean;
  /**
   * Yalnızca paketlerde: paketteki ürünlerin tekil fiyat toplamı ("ayrı ayrı alsan"). Paketlerde
   * `has_discount` false gelir; liste kartındaki kazanç bu alanla `price` farkından çıkar.
   */
  regular_price?: number | string | null;
  shipping_label?: string;
  badge?: string;
  seller_name?: string;
  description_text?: string;
  stock_variants?: {
    id: number;
    name: string;
    quantity: string | number;
    /** Bedene özel fiyat; `null` ise ürünün varsayılan fiyatı geçerlidir. */
    price?: number | string | null;
    /** Ürüne özel beden etiketi (ör. 27 bedenine "S"). */
    label?: string | null;
  }[];
  variant_names?: string[];
  variants?: {
    id: number;
    name: string;
    parent_id?: number;
    name_2?: string | null;
    /** Ürüne özel beden etiketi (ör. 27 bedenine "S"). */
    label?: string | null;
  }[];
  medias?: {
    id: number;
    thumb?: string;
    medium?: string;
    large?: string;
  }[];
  other_colors?: SearchProductColorDto[] | {
    data?: SearchProductColorDto[];
    total_count?: number;
  };
  video_path?: string | null;
  feature_icons?: ProductFeatureIconDto[];
  /** Sıralama rozeti metni; özellik açıklamalarıyla aynı ticker'da gösterilir. */
  ranking_text?: string | null;
  /** Sıralama rozetinin bağlandığı web listesi (`/kategori-slug?c=40&best=sales`). */
  ranking_url?: string | null;
}

export interface SearchProductsResponseDto {
  data?: SearchProductDto[];
  products?: {
    data?: SearchProductDto[];
    current_page?: number;
    last_page?: number;
    total?: number;
    per_page?: number;
  } | SearchProductDto[];
  category?: {
    id: number;
    name: string;
    slug: string;
    description: string;
    seo_title: string;
    seo_description: string;
    children?: {
      id: number;
      parent_id: number;
      name: string;
      slug: string;
    }[];
  };
  /** Menü tabanlı listede (`menu_url`) listenin başlığı; diğer listelerde `null`. */
  menu_item?: { name?: string | null } | null;
  available_filters?: {
    colors?: {
      id: number;
      name: string;
      hex: string | null;
      product_count?: number;
      image?: {
        thumb?: string;
        medium?: string;
        large?: string;
      };
    }[];
    variants?: { id: number; name: string; parent_id: number; product_count?: number }[];
    properties?: {
      id: number;
      name: string;
      parent_id: number | null;
      parent_name: string | null;
      product_count?: number;
    }[];
    price_range?: { min: number; max: number };
    price_ranges?: { label: string; min: number; max: number | null }[];
    product_categories?: {
      id: number;
      name: string;
      slug: string;
      menu_status?: number | string | null;
      product_count?: number;
      parent_id?: number | null;
    }[];
    category_children?: { id: number; name: string; slug: string; parent_id?: number | null }[];
    use_product_category_filters?: boolean;
    /** Listede kombin / fırsat paketi ürünü varsa ilgili filtre gösterilir. */
    has_combination_product?: boolean;
    has_opportunity_package?: boolean;
  };
  total?: number;
  per_page?: number;
  current_page?: number;
  last_page?: number;
}

export interface SearchSuggestionProductDto {
  id: number;
  name: string;
  slug: string;
  image: string;
}

export interface SearchSuggestionCategoryDto {
  id: number;
  name: string;
  slug: string;
}

export interface SearchSuggestionsResponseDto {
  products: SearchSuggestionProductDto[];
  categories: SearchSuggestionCategoryDto[];
}

export interface PopularProductDto {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  price: number | null;
}

/** `size_measurements[].properties[]` — bir bedene ait tek bir ölçü satırı. */
export interface ProductSizeMeasurementPropertyDto {
  property_id?: number | null;
  /** Ölçünün adı (Göğüs, Bel, Genişlik…). */
  parent_name?: string | null;
  property_name?: string | null;
  value?: string | null;
}

/** Beden bazlı ölçüler; ürün `properties` alanından ayrı olarak dönülür. */
export interface ProductSizeMeasurementDto {
  variant_id?: number | null;
  size_id?: number | null;
  size_name?: string | null;
  barcode?: string | null;
  properties?: ProductSizeMeasurementPropertyDto[] | null;
}
