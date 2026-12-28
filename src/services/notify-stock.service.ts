import { apiClient } from '@/lib/axios';

/**
 * Registers a "tell me when this variant is back in stock" request.
 * Mirrors the web `/notify-stock` call; the backend mails the account owner.
 *
 * Despite its name, `variant_id` is the product's own size row (`product_variant.id`,
 * our `pivotId`), not the generic size definition.
 */
export async function postNotifyStock(productVariantId: number): Promise<void> {
  await apiClient.post('/notify-stock', { variant_id: productVariantId });
}
