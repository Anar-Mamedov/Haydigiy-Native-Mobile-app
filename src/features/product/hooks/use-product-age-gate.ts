import type { Product } from '@/types/product.types';
import { useAgeVerificationStore } from '../store/use-age-verification-store';

/**
 * Ürün sayfasının yaş onayı. Hangi ürünün onay istediğine backend karar verir
 * (`requires_age_verification`); burada yalnız kullanıcının cevabıyla birleştirilir.
 */
export function useProductAgeGate(product: Pick<Product, 'requiresAgeVerification'> | null | undefined) {
  const isConfirmed = useAgeVerificationStore((state) => state.isConfirmed);
  const confirm = useAgeVerificationStore((state) => state.confirm);

  return { confirm, isOpen: product?.requiresAgeVerification === true && !isConfirmed };
}
