import type { PropsWithChildren } from 'react';
import { Sheet, YStack } from 'tamagui';
import { AppSheetOverlay } from '@/components/ui/app-sheet-overlay';
import { KeyboardAwareSheetScrollView } from '@/components/ui/keyboard-aware-sheet-scroll-view';
import { SheetBottomCover } from '@/components/ui/sheet-bottom-cover';
import { useFitSheetMaxHeight } from '@/components/ui/use-fit-sheet-max-height';

type PhoneVerificationSheetProps = PropsWithChildren<{
  onExit: () => void | Promise<void>;
  open: boolean;
}>;

/**
 * A session-level, non-dismissible surface for mandatory phone verification.
 *
 * A form sheet like the others: it fits its OTP content and moves with the keyboard. A
 * full-screen percent snap point cannot lift, so the code field and its buttons ended up
 * behind the keyboard.
 */
export function PhoneVerificationSheet({ children, onExit, open }: PhoneVerificationSheetProps) {
  const maxHeight = useFitSheetMaxHeight();

  return (
    <Sheet
      disableDrag
      dismissOnOverlayPress={false}
      dismissOnSnapToBottom={false}
      modal
      moveOnKeyboardChange
      onOpenChange={(nextOpen: boolean) => {
        if (!nextOpen) void onExit();
      }}
      open={open}
      snapPointsMode="fit"
    >
      <AppSheetOverlay />
      <Sheet.Frame
        adjustPaddingForOffscreenContent
        backgroundColor="$background"
        borderTopLeftRadius="$6"
        borderTopRightRadius="$6"
        maxHeight={maxHeight}
        overflow="visible"
        testID="phone-verification-sheet-frame"
      >
        <SheetBottomCover testID="phone-verification-sheet-bottom-cover" />
        <KeyboardAwareSheetScrollView testID="phone-verification-keyboard-aware-scroll">
          <YStack
            alignSelf="center"
            gap="$3"
            maxWidth={440}
            paddingHorizontal="$4"
            paddingVertical="$5"
            width="100%"
          >
            {children}
          </YStack>
        </KeyboardAwareSheetScrollView>
      </Sheet.Frame>
    </Sheet>
  );
}
