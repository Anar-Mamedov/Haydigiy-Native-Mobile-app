import { FavoriteItemDto, FavoriteVariantDto } from './favorite.dtos';
import { FavoriteItem } from '@/types/favorite.types';
import { ProductVariant } from '@/types/product.types';
import { mapSearchProductDto } from '@/features/product/api/product.mapper';
import { sortSizes } from '@/features/product/utils/sort-sizes';

function mapFavoriteVariant(v: FavoriteVariantDto): ProductVariant {
  const qty = typeof v.quantity === 'number' ? v.quantity : parseInt(String(v.quantity || '0'), 10);
  return {
    id: String(v.variant_id ?? v.id),
    name: v.name,
    name2: null,
    quantity: qty,
    price: v.price ? parseFloat(v.price) : 0,
    hasStock: qty > 0,
    pivotId: String(v.variant_id ?? v.id),
  };
}

export function mapFavoriteItemDto(dto: FavoriteItemDto): FavoriteItem {
  const product = mapSearchProductDto(dto.product);

  const variants: ProductVariant[] = Array.isArray(dto.product.variants)
    ? sortSizes(dto.product.variants.map(mapFavoriteVariant))
    : [];

  // The favorites endpoint omits a product-level stock flag, so derive availability
  // from variant quantities (matching the web). Falling back to the product flag
  // only when no variants are present avoids falsely marking items out of stock.
  const hasStock = variants.length > 0 ? variants.some((v) => v.hasStock) : product.hasStock;

  return {
    productId: String(dto.product_id),
    totalFavorites: dto.total_favorites ?? 0,
    product: {
      ...product,
      variants,
      hasStock,
      categories: dto.product.categories ?? [],
      categorySlug: dto.product.category_slugs?.[0] ?? '',
      categoryId: dto.product.category_ids?.[0] ?? undefined,
    },
  };
}
