import { useInsiderNotificationOptinSync } from '../hooks/use-insider-notification-optin-sync';

/**
 * Duyuru Tercihlerim izinlerini Insider profiliyle hizalar. `_layout.tsx` içinde
 * `InsiderIdentitySync`'ten sonra mount edilmelidir: izinler o an aktif olan profile yazılır.
 */
export function InsiderNotificationOptinSync() {
  useInsiderNotificationOptinSync();
  return null;
}
