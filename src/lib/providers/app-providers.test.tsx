import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AppProviders } from './app-providers';

jest.mock('../../../tamagui.config', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('@/lib/theme/use-app-theme', () => ({
  useAppTheme: () => ({ resolvedTheme: 'light' }),
}));

jest.mock('@/lib/theme/use-android-navigation-bar-style', () => ({
  useAndroidNavigationBarStyle: jest.fn(),
}));

jest.mock('expo-status-bar', () => ({
  StatusBar: () => null,
}));

jest.mock('react-native-keyboard-controller', () => {
  const React = jest.requireActual('react');
  const KeyboardTestContext = React.createContext(false);

  return {
    KeyboardProvider: ({ children }: { children: React.ReactNode }) =>
      React.createElement(KeyboardTestContext.Provider, { value: true }, children),
    KeyboardTestContext,
  };
});

// Stands in for Tamagui's portal host: the native portal falls back to a host that only sees
// providers mounted above TamaguiProvider, so the mock reports what that host can read.
jest.mock('tamagui', () => {
  const React = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');
  const { useQueryClient } = jest.requireActual('@tanstack/react-query');
  const { KeyboardTestContext } = jest.requireMock('react-native-keyboard-controller');

  return {
    TamaguiProvider: ({ children }: { children: React.ReactNode }) => {
      const client = useQueryClient();
      const hasKeyboardContext = React.useContext(KeyboardTestContext);
      return React.createElement(
        View,
        { testID: client ? 'portal-has-query-client' : 'portal-missing-query-client' },
        React.createElement(View, {
          testID: hasKeyboardContext
            ? 'portal-has-keyboard-context'
            : 'portal-missing-keyboard-context',
        }),
        children,
      );
    },
    Theme: ({ children }: { children: React.ReactNode }) => children,
  };
});

describe('AppProviders', () => {
  it('keeps the React Query client available to Tamagui portal hosts', () => {
    render(
      <AppProviders>
        <Text>Uygulama</Text>
      </AppProviders>,
    );

    expect(screen.getByTestId('portal-has-query-client')).toBeTruthy();
    expect(screen.getByText('Uygulama')).toBeTruthy();
  });

  it('keeps the keyboard context available to Tamagui portal hosts', () => {
    render(
      <AppProviders>
        <Text>Uygulama</Text>
      </AppProviders>,
    );

    expect(screen.getByTestId('portal-has-keyboard-context')).toBeTruthy();
    expect(screen.queryByTestId('portal-missing-keyboard-context')).toBeNull();
  });
});
