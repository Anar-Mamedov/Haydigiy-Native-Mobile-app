/**
 * Beden (varyant) bazlı fiyat kuralları. Backend her beden için ayrı fiyat dönebilir;
 * fiyatı boş gelen beden ürünün varsayılan fiyatıyla satılır.
 */

import { Product, ProductSize, ProductVariant } from '@/types/product.types';
import { formatSizeDisplayName } from './size-display-name';

/** Fiyat kutularının ihtiyaç duyduğu alanlar; ürün modelindeki adlarla aynıdır. */
export type ProductPricing = Pick<Product, 'discountRate' | 'firstPrice' | 'hasDiscount' | 'price'>;

export type SizeSpecialPrice = {
  /** Aynı özel fiyattan satılan, stokta olan bedenlerin ekranda yazılan adları (ör. "27(S)"). */
  sizeNames: string[];
  price: number;
};

/** Bedenin kendi fiyatı var mı? Boş ya da 0 gelen fiyat "bedene özel fiyat yok" demektir. */
export function hasOwnVariantPrice(price: number | null | undefined): price is number {
  return typeof price === 'number' && Number.isFinite(price) && price > 0;
}

/** `basePrice`'tan `price`'a yüzde kaç indirim olduğu; backend'in ürün indirimi formülü. */
function discountRateFrom(basePrice: number, price: number): number {
  return Math.round(((basePrice - price) / basePrice) * 100);
}

/**
 * Beden fiyatındaki indirimin tabanı, yani üstü çizili fiyat; indirim yoksa `undefined`.
 *
 * Üründen ucuz bedende backend'in rozet tutarından (`discount_amount`) bulunur: tabanın kuralı
 * burada tekrarlanmaz, fiyat kutusu ile rozet çelişmez. Tutar gelmeyen bedende `first_price`
 * beden fiyatından yüksekse odur.
 */
function resolveDiscountBase(
  discountAmount: number | undefined,
  firstPrice: number | undefined,
  variantPrice: number,
): number | undefined {
  if (discountAmount !== undefined && discountAmount > 0) {
    return Math.round((variantPrice + discountAmount) * 100) / 100;
  }

  return firstPrice !== undefined && firstPrice > variantPrice ? firstPrice : undefined;
}

/**
 * Detayda gösterilecek fiyat: seçili bedenin kendi fiyatı varsa o, yoksa ürünün varsayılan fiyatı.
 *
 * Beden fiyatındaki indirimin oranı, üstü çizili fiyattan yeniden hesaplanır.
 */
export function resolveVariantPricing(
  product: ProductPricing,
  variant?: Pick<ProductVariant, 'discountAmount' | 'price'> | null,
): ProductPricing {
  const { discountRate, firstPrice, hasDiscount, price } = product;
  const variantPrice = variant?.price;

  if (!hasOwnVariantPrice(variantPrice)) {
    return { discountRate, firstPrice, hasDiscount, price };
  }

  const discountBase = resolveDiscountBase(variant?.discountAmount, firstPrice, variantPrice);

  return {
    discountRate: discountBase !== undefined ? discountRateFrom(discountBase, variantPrice) : undefined,
    firstPrice: discountBase ?? firstPrice,
    hasDiscount: discountBase !== undefined,
    price: variantPrice,
  };
}

/**
 * Liste kartı için: stokta olup ürünün fiyatından ucuza satılan bedenlerin en düşük fiyatı.
 * Aynı fiyattan satılan bedenler birlikte döner; böyle bir beden yoksa `null` döner.
 */
export function resolveSizeSpecialPrice(
  sizes: ProductSize[] | undefined,
  productPrice: number,
): SizeSpecialPrice | null {
  if (!sizes || !hasOwnVariantPrice(productPrice)) return null;

  let best: SizeSpecialPrice | null = null;

  for (const size of sizes) {
    const sizePrice = size.price;
    if (!size.hasStock || !size.name?.trim() || !hasOwnVariantPrice(sizePrice) || sizePrice >= productPrice) continue;
    const name = formatSizeDisplayName(size);

    if (!best || sizePrice < best.price) {
      best = { sizeNames: [name], price: sizePrice };
    } else if (sizePrice === best.price) {
      best.sizeNames.push(name);
    }
  }

  return best;
}

/** "S bedenine özel", "S ve M bedenlerine özel", "S, M ve L bedenlerine özel" */
export function formatSizeSpecialPriceLabel(sizeNames: string[]): string {
  if (sizeNames.length <= 1) return `${sizeNames[0] ?? ''} bedenine özel`;

  const lastName = sizeNames[sizeNames.length - 1];
  return `${sizeNames.slice(0, -1).join(', ')} ve ${lastName} bedenlerine özel`;
}
