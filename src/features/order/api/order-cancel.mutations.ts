import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderKeys } from './order.keys';
import { mapCancelPreview, toCancelItemPayload } from './order-cancel.mapper';
import {
  isOrderUnderReviewError,
  previewOrderCancelDto,
  submitOrderCancelDto,
} from '@/services/order.service';
import { CancelItem, CancelPreview } from '@/types/order.types';
import { getOperationResolutionId } from '@/features/assistant/store/use-assistant-resolution-store';
import { parseOperationRatingId } from '@/features/assistant/utils/assistant-resolution';

/** Previews the financial impact of cancelling the given items. */
export function usePreviewOrderCancelMutation() {
  return useMutation<CancelPreview, unknown, { id: string; items: CancelItem[] }>({
    mutationFn: async ({ id, items }) => {
      const dto = await previewOrderCancelDto(id, items.map(toCancelItemPayload));
      return mapCancelPreview(dto);
    },
  });
}

/**
 * Submits a cancellation and refreshes the order detail + lists. A failed cancel that moved the
 * order under review (`order_under_review`) changed its status on the server too, so the cached
 * detail and lists are refreshed in that case as well. Asistan'dan gelinen iptalde ölçüm kimliği
 * başlıkla gider; cevaptaki `assistant_resolution` memnuniyet kartının kimliğine çevrilir.
 */
export function useSubmitOrderCancelMutation() {
  const queryClient = useQueryClient();

  const refreshOrder = (id: string) => {
    queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
    queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
  };

  return useMutation<
    { message?: string; assistantRatingId: string | null },
    unknown,
    { id: string; items: CancelItem[]; acknowledged?: boolean }
  >({
    mutationFn: async ({ id, items, acknowledged }) => {
      const dto = await submitOrderCancelDto(
        id,
        items.map(toCancelItemPayload),
        acknowledged,
        getOperationResolutionId('iptal', id),
      );
      return { message: dto?.message, assistantRatingId: parseOperationRatingId(dto) };
    },
    onSuccess: (_data, variables) => refreshOrder(variables.id),
    onError: (error, variables) => {
      if (isOrderUnderReviewError(error)) refreshOrder(variables.id);
    },
  });
}
