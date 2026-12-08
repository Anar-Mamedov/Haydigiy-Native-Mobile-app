/**
 * Tamagui's native integrations, imported once from the root layout before any sheet renders.
 *
 * - keyboard-controller: Sheet `moveOnKeyboardChange` tracks the keyboard frame by frame.
 * - safe-area: Sheet clamps a keyboard-lifted frame below the status bar / Dynamic Island.
 *   Without it Tamagui treats the top inset as 0 and tall form sheets slide under the clock,
 *   where their close control can no longer be tapped.
 */
import '@tamagui/native/setup-keyboard-controller';
import '@tamagui/native/setup-safe-area';
