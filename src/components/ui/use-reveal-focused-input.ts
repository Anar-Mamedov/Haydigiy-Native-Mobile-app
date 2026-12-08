import { useCallback, useEffect, useRef } from 'react';
import {
  TextInput,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type View,
} from 'react-native';
import {
  KeyboardController,
  KeyboardEvents,
  type KeyboardAwareScrollViewRef,
} from 'react-native-keyboard-controller';

/** Space kept between the focused input and the edges of the visible scroll area. */
export const FOCUSED_INPUT_REVEAL_GAP = 24;

type RevealGeometry = {
  inputHeight: number;
  inputY: number;
  scrollY: number;
  viewportHeight: number;
};

/**
 * Scroll offset that brings the focused input into the visible part of the scroller, or `null`
 * when it is already visible. All values are in the scroller's content coordinates.
 */
export function getFocusedInputRevealOffset(
  { inputHeight, inputY, scrollY, viewportHeight }: RevealGeometry,
  gap = FOCUSED_INPUT_REVEAL_GAP,
): number | null {
  const inputBottom = inputY + inputHeight;
  let target: number | null = null;

  if (inputHeight + gap * 2 > viewportHeight) {
    // Taller than the visible area (a long text area): show its top, where typing starts.
    target = Math.max(0, inputY - gap);
  } else if (inputBottom + gap > scrollY + viewportHeight) {
    target = inputBottom + gap - viewportHeight;
  } else if (inputY - gap < scrollY) {
    target = Math.max(0, inputY - gap);
  }

  return target === null || Math.abs(target - scrollY) < 1 ? null : target;
}

/**
 * Keeps the focused input of a sheet form visible once the keyboard is up.
 *
 * The owning Tamagui `Sheet` lifts the frame and `useFitSheetMaxHeight` shrinks it to the space
 * above the keyboard, so the scroller is never covered; it only has to scroll the focused field
 * into its own, now shorter, viewport. Measuring in content coordinates keeps this independent
 * of the sheet's lift animation.
 */
export function useRevealFocusedInput() {
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);
  const contentRef = useRef<View>(null);
  const scrollY = useRef(0);
  const viewportHeight = useRef(0);
  const keyboardVisible = useRef(KeyboardController.isVisible());

  const reveal = useCallback(() => {
    const input = TextInput.State.currentlyFocusedInput();
    const content = contentRef.current;
    if (!keyboardVisible.current || !input || !content || viewportHeight.current <= 0) return;

    input.measureLayout(
      content,
      (_x, inputY, _width, inputHeight) => {
        const offset = getFocusedInputRevealOffset({
          inputHeight,
          inputY,
          scrollY: scrollY.current,
          viewportHeight: viewportHeight.current,
        });
        if (offset !== null) scrollRef.current?.scrollTo({ animated: true, y: offset });
      },
      () => {
        // The focused input lives outside this scroller; another surface owns it.
      },
    );
  }, []);

  useEffect(() => {
    const showSubscription = KeyboardEvents.addListener('keyboardDidShow', () => {
      keyboardVisible.current = true;
      reveal();
    });
    const hideSubscription = KeyboardEvents.addListener('keyboardWillHide', () => {
      keyboardVisible.current = false;
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, [reveal]);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      viewportHeight.current = event.nativeEvent.layout.height;
      reveal();
    },
    [reveal],
  );

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y;
  }, []);

  return { contentRef, onLayout, onScroll, scrollRef };
}
