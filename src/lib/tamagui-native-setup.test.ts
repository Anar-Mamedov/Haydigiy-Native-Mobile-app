const mockLoadedSetups: string[] = [];

jest.mock('@tamagui/native/setup-keyboard-controller', () => {
  mockLoadedSetups.push('keyboard-controller');
});

jest.mock('@tamagui/native/setup-safe-area', () => {
  mockLoadedSetups.push('safe-area');
});

describe('tamagui-native-setup', () => {
  it('enables the keyboard-controller and safe-area integrations sheets rely on', () => {
    jest.isolateModules(() => {
      jest.requireActual('./tamagui-native-setup');
    });

    expect(mockLoadedSetups).toEqual(['keyboard-controller', 'safe-area']);
  });
});
