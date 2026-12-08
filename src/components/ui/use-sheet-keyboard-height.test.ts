import { act, renderHook } from '@testing-library/react-native';
import { KeyboardController, KeyboardEvents } from 'react-native-keyboard-controller';
import { useSheetKeyboardHeight } from './use-sheet-keyboard-height';

type Listener = (event: { height: number }) => void;

function captureKeyboardListeners() {
  const listeners: Record<string, Listener> = {};
  const remove = jest.fn();
  jest.mocked(KeyboardEvents.addListener).mockImplementation(((name: string, listener: Listener) => {
    listeners[name] = listener;
    return { remove };
  }) as unknown as typeof KeyboardEvents.addListener);
  return { listeners, remove };
}

describe('useSheetKeyboardHeight', () => {
  afterEach(() => {
    jest.mocked(KeyboardController.isVisible).mockReturnValue(false);
  });

  it('follows the same will-show / will-hide events the sheet lifts on', () => {
    const { listeners } = captureKeyboardListeners();
    const { result } = renderHook(() => useSheetKeyboardHeight());

    expect(result.current).toBe(0);

    act(() => listeners.keyboardWillShow({ height: 336 }));
    expect(result.current).toBe(336);

    act(() => listeners.keyboardWillHide({ height: 0 }));
    expect(result.current).toBe(0);
  });

  it('starts from the open keyboard when a sheet mounts while typing elsewhere', () => {
    captureKeyboardListeners();
    jest.mocked(KeyboardController.isVisible).mockReturnValue(true);
    jest.mocked(KeyboardController.state).mockReturnValue({ height: 291 } as ReturnType<typeof KeyboardController.state>);

    const { result } = renderHook(() => useSheetKeyboardHeight());

    expect(result.current).toBe(291);
  });

  it('stops listening on unmount', () => {
    const { remove } = captureKeyboardListeners();
    const { unmount } = renderHook(() => useSheetKeyboardHeight());

    unmount();

    expect(remove).toHaveBeenCalledTimes(2);
  });
});
