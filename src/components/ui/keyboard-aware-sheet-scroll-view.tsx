import { PropsWithChildren } from 'react';
import type { ComponentProps, RefObject } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import { KeyboardAwareFormScrollView } from '@/components/ui/keyboard-aware-form-scroll-view';
import { useRevealFocusedInput } from '@/components/ui/use-reveal-focused-input';

type KeyboardAwareSheetScrollViewProps = PropsWithChildren<
  Omit<ComponentProps<typeof KeyboardAwareFormScrollView>, 'children' | 'enabled' | 'innerViewRef' | 'ref'>
>;

/**
 * Shared bottom-sheet form scroller.
 *
 * Keyboard avoidance belongs to the owning Tamagui `Sheet`: `moveOnKeyboardChange` lifts the
 * frame by the keyboard height and `useFitSheetMaxHeight` shrinks it to the space above the
 * keyboard. keyboard-controller's own compensation stays off, otherwise it measures the focused
 * input before the sheet moves, scrolls the form a second time and leaves a keyboard-sized blank
 * under the content. What remains here is scrolling the focused field into the shorter viewport.
 */
export function KeyboardAwareSheetScrollView({
  children,
  onLayout,
  onScroll,
  ...props
}: KeyboardAwareSheetScrollViewProps) {
  const { contentRef, onLayout: trackViewport, onScroll: trackScroll, scrollRef } = useRevealFocusedInput();

  const handleLayout = (event: LayoutChangeEvent) => {
    trackViewport(event);
    onLayout?.(event);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    trackScroll(event);
    onScroll?.(event);
  };

  return (
    <KeyboardAwareFormScrollView
      {...props}
      enabled={false}
      // RN still types `innerViewRef` as a pre-React-19 `RefObject<View>` that cannot hold null.
      innerViewRef={contentRef as RefObject<View>}
      onLayout={handleLayout}
      onScroll={handleScroll}
      ref={scrollRef}
    >
      {children}
    </KeyboardAwareFormScrollView>
  );
}
