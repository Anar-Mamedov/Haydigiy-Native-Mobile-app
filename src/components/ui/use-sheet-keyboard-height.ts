import { useEffect, useState } from 'react';
import { KeyboardController, KeyboardEvents } from 'react-native-keyboard-controller';

function readVisibleKeyboardHeight(): number {
  return KeyboardController.isVisible() ? KeyboardController.state().height : 0;
}

/**
 * Keyboard height as a Tamagui `Sheet` with `moveOnKeyboardChange` sees it.
 *
 * The sheet lifts its frame on `keyboardWillShow` by the event height and drops it on
 * `keyboardWillHide`. Listening to the same two events keeps any layout derived from this
 * value (such as the fitted frame's max height) in step with the lift, instead of lagging
 * behind it like `useKeyboardState`, which only settles on `keyboardDidHide`.
 */
export function useSheetKeyboardHeight(): number {
  const [height, setHeight] = useState(readVisibleKeyboardHeight);

  useEffect(() => {
    const showSubscription = KeyboardEvents.addListener('keyboardWillShow', (event) => {
      if (event.height > 0) setHeight(event.height);
    });
    const hideSubscription = KeyboardEvents.addListener('keyboardWillHide', () => setHeight(0));

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return height;
}
