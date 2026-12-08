import { act, renderHook } from '@testing-library/react-native';
import { TextInput } from 'react-native';
import { KeyboardEvents } from 'react-native-keyboard-controller';
import {
  FOCUSED_INPUT_REVEAL_GAP as GAP,
  getFocusedInputRevealOffset,
  useRevealFocusedInput,
} from './use-reveal-focused-input';

describe('getFocusedInputRevealOffset', () => {
  it('leaves a field that is already visible alone', () => {
    expect(getFocusedInputRevealOffset({ inputHeight: 48, inputY: 100, scrollY: 0, viewportHeight: 400 })).toBeNull();
  });

  it('scrolls a field below the visible area up to just above the bottom edge', () => {
    // Field spans 500–548 in content; viewport shows 0–400 after the sheet shrank for the keyboard.
    expect(getFocusedInputRevealOffset({ inputHeight: 48, inputY: 500, scrollY: 0, viewportHeight: 400 })).toBe(
      548 + GAP - 400,
    );
  });

  it('scrolls back to a field above the visible area', () => {
    expect(getFocusedInputRevealOffset({ inputHeight: 48, inputY: 120, scrollY: 300, viewportHeight: 400 })).toBe(
      120 - GAP,
    );
  });

  it('shows the top of a text area taller than the visible area', () => {
    expect(getFocusedInputRevealOffset({ inputHeight: 380, inputY: 600, scrollY: 0, viewportHeight: 400 })).toBe(
      600 - GAP,
    );
  });

  it('never scrolls above the content start', () => {
    expect(getFocusedInputRevealOffset({ inputHeight: 48, inputY: 10, scrollY: 200, viewportHeight: 400 })).toBe(0);
  });
});

describe('useRevealFocusedInput', () => {
  type Listener = () => void;
  type MeasureSuccess = (x: number, y: number, width: number, height: number) => void;

  let listeners: Record<string, Listener>;

  beforeEach(() => {
    listeners = {};
    jest.mocked(KeyboardEvents.addListener).mockImplementation(((name: string, listener: Listener) => {
      listeners[name] = listener;
      return { remove: jest.fn() };
    }) as unknown as typeof KeyboardEvents.addListener);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function focusInputAt(y: number, height: number) {
    const measureLayout = jest.fn((_relativeTo: unknown, onSuccess: MeasureSuccess) => onSuccess(0, y, 300, height));
    jest
      .spyOn(TextInput.State, 'currentlyFocusedInput')
      .mockReturnValue({ measureLayout } as unknown as ReturnType<typeof TextInput.State.currentlyFocusedInput>);
    return measureLayout;
  }

  function renderReveal() {
    const hook = renderHook(() => useRevealFocusedInput());
    const scrollTo = jest.fn();
    Object.assign(hook.result.current.scrollRef, { current: { scrollTo } });
    Object.assign(hook.result.current.contentRef, { current: {} });
    return { ...hook, scrollTo };
  }

  function layout(result: ReturnType<typeof renderReveal>['result'], height: number) {
    act(() => {
      result.current.onLayout({ nativeEvent: { layout: { height, width: 400, x: 0, y: 0 } } } as never);
    });
  }

  it('scrolls the focused field into the shrunken form once the keyboard is up', () => {
    focusInputAt(500, 48);
    const { result, scrollTo } = renderReveal();

    layout(result, 400);
    expect(scrollTo).not.toHaveBeenCalled();

    act(() => listeners.keyboardDidShow());

    expect(scrollTo).toHaveBeenCalledWith({ animated: true, y: 548 + GAP - 400 });
  });

  it('re-checks when the frame shrinks after the keyboard is already up', () => {
    focusInputAt(300, 48);
    const { result, scrollTo } = renderReveal();

    layout(result, 600);
    act(() => listeners.keyboardDidShow());
    expect(scrollTo).not.toHaveBeenCalled();

    layout(result, 250);
    expect(scrollTo).toHaveBeenCalledWith({ animated: true, y: 348 + GAP - 250 });
  });

  it('accounts for the current scroll position', () => {
    focusInputAt(500, 48);
    const { result, scrollTo } = renderReveal();

    layout(result, 400);
    act(() => {
      result.current.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 200 } } } as never);
    });
    act(() => listeners.keyboardDidShow());

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('does nothing once the keyboard starts hiding', () => {
    focusInputAt(500, 48);
    const { result, scrollTo } = renderReveal();

    act(() => listeners.keyboardDidShow());
    act(() => listeners.keyboardWillHide());
    layout(result, 400);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('ignores a focused field that belongs to another scroller', () => {
    const measureLayout = jest.fn((_relativeTo: unknown, _onSuccess: MeasureSuccess, onFail: () => void) => onFail());
    jest
      .spyOn(TextInput.State, 'currentlyFocusedInput')
      .mockReturnValue({ measureLayout } as unknown as ReturnType<typeof TextInput.State.currentlyFocusedInput>);
    const { result, scrollTo } = renderReveal();

    layout(result, 400);
    act(() => listeners.keyboardDidShow());

    expect(measureLayout).toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
