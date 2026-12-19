import type { View } from 'react-native';
import { Dimensions } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';
import { useMaxHeightAboveKeyboard } from './use-max-height-above-keyboard';
import { useSheetKeyboardHeight } from './use-sheet-keyboard-height';

jest.mock('./use-sheet-keyboard-height', () => ({ useSheetKeyboardHeight: jest.fn(() => 0) }));

const mockKeyboardHeight = useSheetKeyboardHeight as jest.Mock;

function renderAt(top: number) {
  const rendered = renderHook(() => useMaxHeightAboveKeyboard());
  rendered.result.current.ref.current = {
    measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) =>
      callback(0, top, 375, 500),
  } as unknown as View;
  return rendered;
}

describe('useMaxHeightAboveKeyboard', () => {
  afterEach(() => mockKeyboardHeight.mockReturnValue(0));

  it('does not limit the panel while the keyboard is closed', () => {
    const { result } = renderAt(200);

    act(() => result.current.onLayout());

    expect(result.current.maxHeight).toBeUndefined();
  });

  it('ends the panel at the top of the open keyboard', () => {
    mockKeyboardHeight.mockReturnValue(336);
    const { result } = renderAt(200);
    expect(result.current.maxHeight).toBeUndefined();

    act(() => result.current.onLayout());

    expect(result.current.maxHeight).toBe(Dimensions.get('window').height - 336 - 200);
  });
});
