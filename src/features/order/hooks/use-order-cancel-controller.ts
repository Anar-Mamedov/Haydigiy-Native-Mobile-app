import {
  buildOrderItemGroups,
  findGroupByOrderItemId,
  flattenGroupRows,
  getGroupRowIds,
  getOrderItemRowIds,
  getPreselectRowIds,
  type OrderItemGroup,
  type OrderItemSelectionRow,
} from '@/features/order/utils/order-item-groups';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCancellationReasonsQuery, useOrderDetailQuery } from '../api/order.queries';
import {
  usePreviewOrderCancelMutation,
  useSubmitOrderCancelMutation,
} from '../api/order-cancel.mutations';
import { isOrderCancellableStatus } from '../utils/order-status';
import {
  getAcknowledgementRequiredPreview,
  getCancelErrorMessage,
  getCancellationBlockedPreview,
  isOrderUnderReviewError,
} from '@/services/order.service';
import { CancelItem, CancelPreview} from '@/types/order.types';
import { operationRatingIdFromError } from '@/features/assistant/utils/assistant-resolution';
import type { OrderCancelResult } from '../components/order-cancel-result-sheet';

/** İptal ekranının kartı: tek ürün ya da içindeki ürünler tek tek seçilebilen paket. */
export type CancelItemGroup = OrderItemGroup;
/** İptal ekranının seçilebilir satırı (bir adet). */
export type ExpandedCancelItem = OrderItemSelectionRow;

/** Asistan'dan gelinen iptalin sonucu (memnuniyet kartıyla) ve sayfa kapanınca gidilecek yer. */
type CancelOperationResult = OrderCancelResult & { afterClose: 'orders' | 'detail' | 'stay' };

type Options = {
  preselectItemId: number | null;
  /** `?urun=` — Haydi Asistan'ın tek ürünlü siparişte işaret ettiği kalem; sipariş iptal edilebiliyorsa tüm adetleri seçilir. */
  preselectOrderItemId?: number | null;
  selectAll: boolean;
  enabled: boolean;
};

/**
 * Orchestrates the order cancellation flow: per-unit selection + reason, the
 * `cancel-preview` step, the campaign-break / blocked warning, and the final
 * `cancel` submission — mirroring the web OrderCancellation screen.
 */
export function useOrderCancelController(orderId: string, options: Options) {
  const router = useRouter();
  const detailQuery = useOrderDetailQuery(orderId, options.enabled);
  const reasonsQuery = useCancellationReasonsQuery(options.enabled);
  const previewMutation = usePreviewOrderCancelMutation();
  const submitMutation = useSubmitOrderCancelMutation();

  const order = detailQuery.data;
  const reasons = useMemo(() => reasonsQuery.data ?? [], [reasonsQuery.data]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [itemReasons, setItemReasons] = useState<Record<string, number>>({});
  const [warningPreview, setWarningPreview] = useState<CancelPreview | null>(null);
  const [pendingItems, setPendingItems] = useState<CancelItem[]>([]);
  const [focusToken, setFocusToken] = useState(0);
  const [operationResult, setOperationResult] = useState<CancelOperationResult | null>(null);
  const appliedTokenRef = useRef(-1);

  /**
   * Ekranda basılan kartlar. Paket tek kartta toplanır ama içindeki her ürün
   * kendi satırıdır: kullanıcı paketten dilediğini iptal edebilir.
   */
  const itemGroups = useMemo<CancelItemGroup[]>(
    () => buildOrderItemGroups(order?.items, order?.displayItems),
    [order?.items, order?.displayItems],
  );

  /** Seçim, neden ve istek gövdesi hep bu düz satır listesi üzerinden yürür. */
  const expandedItems = useMemo<ExpandedCancelItem[]>(
    () => flattenGroupRows(itemGroups),
    [itemGroups],
  );

  const isCancelable = order ? isOrderCancellableStatus(order.status, order.statusId) : false;

  const defaultReasonId = useMemo(() => {
    const match = reasons.find((reason) => {
      const normalized = reason.name.trim().toLocaleLowerCase('tr-TR');
      return normalized.includes('vazgeç') || normalized.includes('vazgec');
    });
    return match?.id ?? null;
  }, [reasons]);

  // The screen lives in the tab navigator and is not remounted between opens, so
  // bump a token on every focus to force the preselection to re-apply.
  useFocusEffect(
    useCallback(() => {
      setFocusToken((token) => token + 1);
    }, []),
  );

  // Apply ?item_id / ?select_all preselection for the current focus once items
  // are loaded. The token guard ensures user toggles and background refetches
  // don't reset the selection mid-session, while each new open resets it.
  useEffect(() => {
    if (expandedItems.length === 0) return;
    if (appliedTokenRef.current === focusToken) return;
    appliedTokenRef.current = focusToken;

    const orderItemRowIds = getOrderItemRowIds(
      expandedItems,
      options.preselectOrderItemId ?? null,
      () => isCancelable,
    );

    if (orderItemRowIds.length > 0) {
      setSelectedIds(orderItemRowIds);
    } else if (options.preselectItemId) {
      // Paket bileşeni açıldıysa paketin tamamı işaretlenir; kullanıcı istemediklerini kaldırır.
      const target = findGroupByOrderItemId(itemGroups, options.preselectItemId);
      setSelectedIds(target ? getPreselectRowIds(target) : []);
    } else if (options.selectAll && isCancelable) {
      setSelectedIds(expandedItems.map((entry) => entry.expandedId));
    } else {
      setSelectedIds([]);
    }
    setItemReasons({});
  }, [
    focusToken,
    itemGroups,
    expandedItems,
    options.preselectItemId,
    options.preselectOrderItemId,
    options.selectAll,
    isCancelable,
  ]);

  // Selected units default to the "Vazgeçtim" reason until the user changes it.
  useEffect(() => {
    if (!defaultReasonId || selectedIds.length === 0) return;
    setItemReasons((prev) => {
      let changed = false;
      const next = { ...prev };
      selectedIds.forEach((id) => {
        if (next[id] == null) {
          next[id] = defaultReasonId;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [defaultReasonId, selectedIds]);

  const toggleSelect = useCallback((expandedId: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(expandedId)) {
        setItemReasons((reasonsMap) => {
          const next = { ...reasonsMap };
          delete next[expandedId];
          return next;
        });
        return prev.filter((id) => id !== expandedId);
      }
      return [...prev, expandedId];
    });
  }, []);

  /** Paket başlığındaki kutu: tamamı seçiliyse hepsini kaldırır, değilse hepsini seçer. */
  const toggleGroup = useCallback(
    (groupId: string) => {
      const group = itemGroups.find((entry) => entry.groupId === groupId);
      if (!group) return;
      const rowIds = getGroupRowIds(group);

      setSelectedIds((prev) => {
        const allSelected = rowIds.every((id) => prev.includes(id));
        if (!allSelected) return Array.from(new Set([...prev, ...rowIds]));

        setItemReasons((reasonsMap) => {
          const next = { ...reasonsMap };
          rowIds.forEach((id) => delete next[id]);
          return next;
        });
        return prev.filter((id) => !rowIds.includes(id));
      });
    },
    [itemGroups],
  );

  const setReason = useCallback((expandedId: string, reasonId: number) => {
    setItemReasons((prev) => ({ ...prev, [expandedId]: reasonId }));
  }, []);

  /** Seçilen satırları isteğe çevirir; her satır kendi `order_item` kaydına karşılık gelir. */
  const buildItems = useCallback(
    (ids: string[], reasonResolver: (id: string) => number | undefined): CancelItem[] =>
      ids.flatMap((id) => {
        const entry = expandedItems.find((item) => item.expandedId === id);
        const reasonId = reasonResolver(id);
        if (!entry || !reasonId) return [];

        return [
          {
            orderItemId: entry.orderItemId,
            quantity: entry.quantity,
            cancellationReasonId: reasonId,
          },
        ];
      }),
    [expandedItems],
  );

  const onSuccess = useCallback(
    (message?: string, assistantRatingId: string | null = null) => {
      setSelectedIds([]);
      setItemReasons({});
      setPendingItems([]);
      setWarningPreview(null);
      const text = message || 'Sipariş iptal talebiniz alındı.';
      // Asistan'dan gelinen iptal: sonucun altında memnuniyet kartı (uyarı penceresine kart konamaz).
      if (assistantRatingId) {
        setOperationResult({ tone: 'success', message: text, assistantRatingId, afterClose: 'orders' });
        return;
      }
      Alert.alert('Başarılı', text, [
        { text: 'Tamam', onPress: () => router.replace('/orders') },
      ]);
    },
    [router],
  );

  const handleError = useCallback(
    (error: unknown, items: CancelItem[]) => {
      const preview = getCancellationBlockedPreview(error) ?? getAcknowledgementRequiredPreview(error);
      if (preview) {
        setWarningPreview(preview);
        setPendingItems(items);
        return;
      }
      setWarningPreview(null);
      const assistantRatingId = operationRatingIdFromError(error);
      if (assistantRatingId) {
        setOperationResult({
          tone: 'error',
          message: getCancelErrorMessage(error),
          assistantRatingId,
          afterClose: isOrderUnderReviewError(error) ? 'detail' : 'stay',
        });
        return;
      }
      if (!isOrderUnderReviewError(error)) {
        Alert.alert('Hata', getCancelErrorMessage(error));
        return;
      }
      // Sipariş kontrole geçti ("İptal işlemi kontrol ediliyor"): iptal ekranında yapılacak bir şey
      // kalmadı, "Tamam" sipariş detayına götürür. Detay yığında varsa ona dönülür (geri tuşu iptal
      // ekranına dönmez), yoksa iptal ekranının yerine açılır.
      Alert.alert('Hata', getCancelErrorMessage(error), [
        { text: 'Tamam', onPress: () => router.dismissTo(`/order/${orderId}` as never) },
      ]);
    },
    [router, orderId],
  );

  const cancel = useCallback(async () => {
    if (!order || !isCancelable) {
      Alert.alert('Hata', 'Bu sipariş durumu için iptal talebi oluşturulamaz.');
      return;
    }
    const items = buildItems(selectedIds, (id) => itemReasons[id]);
    if (items.length === 0) {
      Alert.alert('Eksik Seçim', 'Lütfen iptal etmek istediğiniz ürünleri ve iptal nedenini seçin.');
      return;
    }
    try {
      const preview = await previewMutation.mutateAsync({ id: orderId, items });
      if (preview.cancellationBlocked || preview.campaignWillBreak) {
        setWarningPreview(preview);
        setPendingItems(items);
        return;
      }
      const result = await submitMutation.mutateAsync({ id: orderId, items });
      onSuccess(result.message, result.assistantRatingId);
    } catch (error) {
      handleError(error, items);
    }
  }, [
    order,
    isCancelable,
    buildItems,
    selectedIds,
    itemReasons,
    previewMutation,
    submitMutation,
    orderId,
    onSuccess,
    handleError,
  ]);

  const confirmWarning = useCallback(async () => {
    if (pendingItems.length === 0) return;
    try {
      const result = await submitMutation.mutateAsync({
        id: orderId,
        items: pendingItems,
        acknowledged: true,
      });
      onSuccess(result.message, result.assistantRatingId);
    } catch (error) {
      handleError(error, pendingItems);
    }
  }, [pendingItems, submitMutation, orderId, onSuccess, handleError]);

  const cancelAll = useCallback(async () => {
    const fallbackReasonId = defaultReasonId ?? reasons[0]?.id;
    if (!fallbackReasonId) {
      setWarningPreview(null);
      Alert.alert('Hata', 'İptal nedenleri henüz yüklenmedi. Lütfen tekrar deneyin.');
      return;
    }
    const allIds = expandedItems.map((entry) => entry.expandedId);
    const items = buildItems(allIds, (id) => itemReasons[id] ?? fallbackReasonId);
    if (items.length === 0) {
      setWarningPreview(null);
      Alert.alert('Hata', 'İptal edilecek aktif ürün bulunamadı.');
      return;
    }
    try {
      const result = await submitMutation.mutateAsync({ id: orderId, items });
      onSuccess(
        result.message ||
          'Siparişiniz tamamen iptal edildi, iade tutarı bankanıza bağlı olarak birkaç gün içinde kartınıza yansır.',
        result.assistantRatingId,
      );
    } catch (error) {
      handleError(error, items);
    }
  }, [
    defaultReasonId,
    reasons,
    expandedItems,
    buildItems,
    itemReasons,
    submitMutation,
    orderId,
    onSuccess,
    handleError,
  ]);

  const closeWarning = useCallback(() => {
    if (submitMutation.isPending) return;
    setWarningPreview(null);
    setPendingItems([]);
  }, [submitMutation.isPending]);

  const closeOperationResult = useCallback(() => {
    const afterClose = operationResult?.afterClose;
    setOperationResult(null);
    if (afterClose === 'orders') router.replace('/orders');
    else if (afterClose === 'detail') router.dismissTo(`/order/${orderId}` as never);
  }, [operationResult, router, orderId]);

  const selectedCount = selectedIds.length;
  const allSelectedHaveReasons =
    isCancelable && selectedCount > 0 && selectedIds.every((id) => itemReasons[id] != null);

  return {
    order,
    reasons,
    itemGroups,
    expandedItems,
    isCancelable,
    selectedIds,
    itemReasons,
    selectedCount,
    allSelectedHaveReasons,
    isLoading: detailQuery.isPending,
    isError: detailQuery.isError,
    refetch: detailQuery.refetch,
    isSubmitting: previewMutation.isPending || submitMutation.isPending,
    isConfirming: submitMutation.isPending,
    warningPreview,
    showWarning: warningPreview !== null,
    toggleSelect,
    toggleGroup,
    setReason,
    cancel,
    confirmWarning,
    cancelAll,
    closeWarning,
    operationResult,
    closeOperationResult,
  };
}
