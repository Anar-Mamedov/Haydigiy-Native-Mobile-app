import { useEffect } from 'react';
import { useAnnouncementPreferencesQuery } from '@/features/announcement-preferences/api/announcement-preferences.queries';
import { useAuthStore } from '@/features/auth/store/use-auth-store';
import { insiderTracker } from '../services/insider-tracker';

/**
 * Oturumdaki kullanıcının Duyuru Tercihlerim izinlerini Insider profiline yansıtır
 * (`email_optin`, `sms_optin`, `whatsapp_optin`).
 *
 * Kaynak, tercih ekranıyla aynı sorgudur: girişte ve uygulama açılışında backend'den okunur,
 * ekran açılınca tazelenir, kaydetme de aynı önbelleği günceller. Böylece her yol tek yerden
 * geçer. İzinler bilerek cihazdaki oturum kaydından okunmaz; kullanıcı izni webden kapattıysa
 * o kayıt eskide kalır ve uygulama kapalı izni Insider'da yeniden açardı.
 */
export function useInsiderNotificationOptinSync(): void {
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const { data: preferences } = useAnnouncementPreferencesQuery();

  useEffect(() => {
    if (userId === null || !preferences) return;

    insiderTracker.setNotificationOptins({
      email: preferences.email,
      sms: preferences.sms,
      whatsapp: preferences.whatsapp,
    });
  }, [preferences, userId]);
}
