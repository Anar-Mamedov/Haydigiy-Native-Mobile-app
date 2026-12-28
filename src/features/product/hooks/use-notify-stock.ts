import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/features/auth/store/use-auth-store';
import { postNotifyStock } from '@/services/notify-stock.service';
import { ProductVariant } from '@/types/product.types';

/** Talep gönderilemediğinde kullanıcıya gösterilecek metin. */
const NOTIFY_STOCK_ERROR_MESSAGE =
  'Bildirim talebiniz gönderilemedi. Lütfen daha sonra tekrar deneyin.';

/** Stok bildirimi için bedenden gereken tek bilgi: ürünün kendi beden satırı. */
type NotifiableVariant = Pick<ProductVariant, 'pivotId'>;

/**
 * Backend `product_variant.id` bekliyor, yani `pivotId`. Bedenin `id` alanı genel
 * beden tanımıdır (S, M, L) ve o tabloda ilgisiz bir ürünün satırına denk gelebilir;
 * bu yüzden `pivotId` yoksa `id`'ye düşülmez, talep hiç gönderilmez.
 */
function toProductVariantId(variant: NotifiableVariant | null | undefined): number | null {
  if (!variant?.pivotId) return null;

  const parsed = Number(variant.pivotId);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * "Gelince Haber Ver" akışının durumu. Talep gönderilen varyantlar oturum
 * boyunca hatırlanır; aynı bedene tekrar istek gönderilmesini engeller.
 *
 * Misafir kullanıcı da butonu görür: talep önce beklemeye alınır, kullanıcı
 * giriş ekranına yönlendirilir ve oturum açılır açılmaz istek otomatik gider.
 * Bekleyen talep bilerek hook'un kendi state'inde tutuluyor — böylece talebi
 * hangi ekran başlattıysa onu yalnızca o ekran tamamlar ve web'deki gibi
 * başka bir ürünün ekranında yanlış varyant için tetiklenemez.
 *
 * Ekranlar bedenin kendisini verir; hangi kimliğin gönderileceği yalnızca burada
 * seçilir. Böylece istek ile "Talebini Aldık" kontrolü hep aynı kimliği kullanır.
 */
export function useNotifyStock() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => Boolean(state.user));
  const [notifiedIds, setNotifiedIds] = useState<number[]>([]);
  const [isNotifying, setIsNotifying] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

  const isVariantNotified = useCallback(
    (variant: NotifiableVariant | null | undefined) => {
      const productVariantId = toProductVariantId(variant);
      return productVariantId !== null && notifiedIds.includes(productVariantId);
    },
    [notifiedIds],
  );

  const sendNotification = useCallback(async (productVariantId: number) => {
    setIsNotifying(true);
    setErrorMessage(null);
    try {
      await postNotifyStock(productVariantId);
      setNotifiedIds((current) =>
        current.includes(productVariantId) ? current : [...current, productVariantId],
      );
    } catch (error) {
      // Hata sessiz kalmıyor: aynı dialog hata metniyle açılıyor. Giriş sonrası
      // otomatik gönderimde kullanıcı başka bir sekmede olabildiği için kalıcı
      // bir yüzey (dialog) seçildi; geri döndüğünde mesajı görüyor.
      console.warn('[NotifyStock] Stok bildirimi talebi gönderilemedi.', error);
      setErrorMessage(NOTIFY_STOCK_ERROR_MESSAGE);
    } finally {
      setIsConfirmationOpen(true);
      setIsNotifying(false);
    }
  }, []);

  const requestNotification = useCallback(
    async (variant: NotifiableVariant | null | undefined) => {
      if (!variant) return;

      const productVariantId = toProductVariantId(variant);
      if (productVariantId === null) {
        // Yanlış ürüne talep yazmaktansa gönderilmez, ama kullanıcı da sessiz bırakılmaz.
        console.warn('[NotifyStock] Bedenin pivotId bilgisi yok, talep gönderilmedi.');
        setErrorMessage(NOTIFY_STOCK_ERROR_MESSAGE);
        setIsConfirmationOpen(true);
        return;
      }

      if (!isAuthenticated) {
        setPendingId(productVariantId);
        // Profil sekmesi misafire giriş formunu gösteriyor; uygulamadaki
        // "önce giriş yap" akışlarının tamamı buraya yönleniyor.
        router.push('/profile');
        return;
      }

      await sendNotification(productVariantId);
    },
    [isAuthenticated, router, sendNotification],
  );

  // Giriş tamamlanır tamamlanmaz bekleyen talebi gönder. Zustand oturumu anında
  // güncellediği için kullanıcı ürüne geri dönmeden önce istek yola çıkar.
  useEffect(() => {
    if (!isAuthenticated || pendingId === null) return;

    setPendingId(null);
    void sendNotification(pendingId);
  }, [isAuthenticated, pendingId, sendNotification]);

  const closeConfirmation = useCallback(() => {
    setIsConfirmationOpen(false);
    setErrorMessage(null);
  }, []);

  return {
    closeConfirmation,
    /** Dolu olduğunda talep gönderilemedi demektir; dialog hata metnini gösterir. */
    errorMessage,
    isConfirmationOpen,
    isNotifying,
    isVariantNotified,
    requestNotification,
  };
}
