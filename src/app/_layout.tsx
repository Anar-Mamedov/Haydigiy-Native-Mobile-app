import '@/lib/tamagui-native-setup';
import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppProviders } from '@/lib/providers/app-providers';
import { APP_FONTS } from '@/lib/theme/app-fonts';
import { IncomingLinkHandler } from '@/components/navigation/incoming-link-handler';
import { InsiderIdentitySync } from '@/features/insider/components/insider-identity-sync';
import { InsiderIntegration } from '@/features/insider/components/insider-integration';
import { InsiderNotificationOptinSync } from '@/features/insider/components/insider-notification-optin-sync';
import { OtaUpdateWatcher } from '@/components/ota-update-watcher';
import { AnalyticsIntegration } from '@/features/analytics/components/analytics-integration';
import { AppUpdateProvider } from '@/features/app-update/components/app-update-provider';
import { CartHydrator } from '@/features/cart/components/cart-hydrator';
import { CookieConsentGate } from '@/features/consent/components/cookie-consent-gate';
import { NotificationPermissionRequest } from '@/features/notifications/components/notification-permission-request';
import { PhoneVerificationGate } from '@/features/profile/components/phone-verification-gate';
import { loadWebStyles } from '../theme/web-css';

/**
 * Linkle doğrudan açılan kök ekranların (ürün, blog, bilgi sayfaları) altına
 * sekmeler (ana sayfa) konur; böylece geri butonu ve iOS kenardan kaydırma
 * hareketi ana sayfaya döner. `anchor` yalnızca derin bağlantıda kullanılır.
 */
export const unstable_settings = {
  anchor: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete
SplashScreen.preventAutoHideAsync();

loadWebStyles();

export default function RootLayout() {
  // Android'de gömülü olduğundan ilk render'da yüklü döner; bkz. app-fonts.ts.
  const [loaded, error] = useFonts(APP_FONTS);

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProviders>
        <AppUpdateProvider>
          <OtaUpdateWatcher />
          <CartHydrator />
          <Stack
            screenOptions={{
              fullScreenGestureEnabled: true,
              gestureEnabled: true,
              headerShown: false,
            }}
          />
          <IncomingLinkHandler />
          <InsiderIntegration />
          {/* Kalıcı oturumu SDK başlatıldıktan sonra yeniden tanıtır. */}
          <InsiderIdentitySync />
          {/* İzinler tanıtılmış profile yazılır; kimlikten sonra gelmeli. */}
          <InsiderNotificationOptinSync />
          {/* Rota ölçümü + kimlik bağlama. İzin kapısı dispatcher'ın içindedir. */}
          <AnalyticsIntegration />
          {/* KVKK aydınlatması diğer istemlerin önünde cevaplanmalı. */}
          <CookieConsentGate />
          {/* Mounted after Insider so the SDK is registered before we prompt. */}
          <NotificationPermissionRequest />
          <PhoneVerificationGate />
        </AppUpdateProvider>
      </AppProviders>
    </GestureHandlerRootView>
  );
}
