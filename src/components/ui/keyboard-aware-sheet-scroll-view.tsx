import { PropsWithChildren } from 'react';
import type { ComponentProps } from 'react';
import { KeyboardAwareFormScrollView } from '@/components/ui/keyboard-aware-form-scroll-view';

type KeyboardAwareSheetScrollViewProps = PropsWithChildren<
  Omit<ComponentProps<typeof KeyboardAwareFormScrollView>, 'children' | 'enabled'>
>;

/**
 * Shared bottom-sheet form scroller.
 *
 * Keyboard avoidance belongs to the owning Tamagui `Sheet`: `moveOnKeyboardChange` lifts the
 * whole frame by the keyboard height. The scroller's own keyboard compensation stays off,
 * otherwise it measures the focused input before the sheet moves, scrolls the form a second
 * time and leaves a keyboard-sized blank under the content.
 */
export function KeyboardAwareSheetScrollView({ children, ...props }: KeyboardAwareSheetScrollViewProps) {
  return (
    <KeyboardAwareFormScrollView {...props} enabled={false}>
      {children}
    </KeyboardAwareFormScrollView>
  );
}
