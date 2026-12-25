import { ProductVariant } from '@/types/product.types';
import { sortSizes } from '../utils/sort-sizes';

const parseSafely = (value: unknown): number => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

interface VariantDto {
  id: number | string;
  name: string;
  name_2?: string | null;
  quantity?: number | string;
  price?: number | string;
  /** Ürün detayında bedenin toplam indirimi (TL); beden ucuz değilse `null`. */
  discount_amount?: number | string | null;
  /** Arama yanıtlarında ürüne özel beden etiketi doğrudan varyantta gelir. */
  label?: string | null;
  pivot?: {
    id?: number | string;
    quantity?: number | string;
    price?: number | string;
    /** Ürün detayında ürüne özel beden etiketi (ör. 27 bedenine "S") pivot satırında gelir. */
    label?: string | null;
  };
}

/** Boş gelen etiketi "etiket yok" sayar; ekranda "27()" gibi bir gösterim oluşmaz. */
export function normalizeSizeLabel(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

/** İndirimi olmayan (ya da alanı hiç göndermeyen) yanıtı "indirim yok" sayar. */
function normalizeDiscountAmount(value: unknown): number | undefined {
  const amount = parseSafely(value);
  return amount > 0 ? amount : undefined;
}

/** Maps a raw variant DTO to the domain `ProductVariant` (shared across endpoints). */
export function mapVariant(dto: VariantDto): ProductVariant {
  const quantity = parseSafely(dto.pivot?.quantity ?? dto.quantity);
  return {
    id: String(dto.id),
    name: dto.name,
    name2: dto.name_2 ?? null,
    label: normalizeSizeLabel(dto.pivot?.label ?? dto.label),
    quantity,
    price: parseSafely(dto.pivot?.price ?? dto.price),
    discountAmount: normalizeDiscountAmount(dto.discount_amount),
    hasStock: quantity > 0,
    pivotId: dto.pivot?.id != null ? String(dto.pivot.id) : String(dto.id),
  };
}

/** Maps an array of variant DTOs (or undefined) to domain variants, ordered from the smallest size. */
export function mapVariants(dtos: VariantDto[] | undefined): ProductVariant[] {
  return Array.isArray(dtos) ? sortSizes(dtos.map(mapVariant)) : [];
}
