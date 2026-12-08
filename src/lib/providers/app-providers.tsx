import { PropsWithChildren } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { TamaguiProvider, Theme } from 'tamagui';
import { queryClient } from '@/lib/query-client';
import { useAndroidNavigationBarStyle } from '@/lib/theme/use-android-navigation-bar-style';
import { useAppTheme } from '@/lib/theme/use-app-theme';
import { useNativeColorScheme } from '@/lib/theme/use-native-color-scheme';
import config from '../../../tamagui.config';

export function AppProviders({ children }: PropsWithChildren) {
  const { resolvedTheme, themePreference } = useAppTheme();
  useNativeColorScheme(themePreference);
  useAndroidNavigationBarStyle(resolvedTheme);

  return (
    <QueryClientProvider client={queryClient}>
      {/*
        TamaguiProvider mounts the portal host that renders modal sheets. Providers above it
        stay reachable from portal content; providers below it do not, so KeyboardProvider must
        wrap TamaguiProvider for keyboard-aware sheets to read the keyboard context.
      */}
      <KeyboardProvider>
        <TamaguiProvider config={config} defaultTheme={resolvedTheme}>
          <Theme name={resolvedTheme}>
            <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
            {children}
          </Theme>
        </TamaguiProvider>
      </KeyboardProvider>
    </QueryClientProvider>
  );
}
