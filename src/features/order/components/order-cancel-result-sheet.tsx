import { Sheet, XStack, YStack } from 'tamagui';
import { AppButton } from '@/components/ui/app-button';
import { Paragraph } from '@/components/ui/app-paragraph';
import { AppSheetOverlay } from '@/components/ui/app-sheet-overlay';
import { IconButton } from '@/components/ui/icon-button';
import { CircleAlert, CircleCheck, X } from '@/components/ui/icons';
import { KeyboardAwareSheetScrollView } from '@/components/ui/keyboard-aware-sheet-scroll-view';
import { SheetBottomCover } from '@/components/ui/sheet-bottom-cover';
import { useFitSheetMaxHeight } from '@/components/ui/use-fit-sheet-max-height';
import { AssistantOperationRating } from '@/features/assistant/components/resolution/assistant-operation-rating';

export type OrderCancelResultTone = 'success' | 'error';

export type OrderCancelResult = {
  tone: OrderCancelResultTone;
  message: string;
  /** İptal API'sinin `assistant_resolution` kimliği; sonuç bu sayfayla yalnız o varken gösterilir. */
  assistantRatingId: string;
};

type Props = {
  result: OrderCancelResult | null;
  onClose: () => void;
};

const TITLE: Record<OrderCancelResultTone, string> = { success: 'Başarılı', error: 'Hata' };

/**
 * Asistan'dan gelinen iptalin sonucu: mesajın hemen altında memnuniyet kartı. Kart yorum alanı taşıdığı
 * için kanonik form sheet kalıbındadır (klavye ile yukarı kayar, içerik klavye üstünde kalır). Standart
 * iptal sonucu bu sayfayı açmaz, eskisi gibi uyarı penceresiyle gösterilir.
 */
export function OrderCancelResultSheet({ result, onClose }: Props) {
  const tone = result?.tone ?? 'success';
  const maxHeight = useFitSheetMaxHeight();

  return (
    <Sheet
      dismissOnOverlayPress
      modal
      moveOnKeyboardChange
      onOpenChange={(open: boolean) => !open && onClose()}
      open={result !== null}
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
        testID="order-cancel-result-sheet-frame"
      >
        <SheetBottomCover testID="order-cancel-result-sheet-bottom-cover" />
        <XStack alignItems="center" gap="$2" paddingHorizontal="$4" paddingTop="$3">
          {tone === 'success' ? <CircleCheck color="$green10" size={22} /> : <CircleAlert color="$red10" size={22} />}
          <Paragraph accessibilityRole="header" color={tone === 'success' ? '$green10' : '$red10'} flex={1} fontSize={17} fontWeight="800">
            {TITLE[tone]}
          </Paragraph>
          <IconButton accessibilityLabel="Kapat" onPress={onClose} testID="order-cancel-result-close">
            <X color="$color" size={22} />
          </IconButton>
        </XStack>
        <KeyboardAwareSheetScrollView
          contentContainerStyle={{ gap: 16, paddingHorizontal: 16, paddingTop: 8 }}
          testID="order-cancel-result-keyboard-aware-scroll"
        >
          <YStack backgroundColor="$backgroundHover" borderRadius="$4" padding="$3">
            <Paragraph color="$color" fontSize={14} textAlign="center">
              {result?.message}
            </Paragraph>
          </YStack>
          <AssistantOperationRating resolutionId={result?.assistantRatingId ?? null} />
          <AppButton
            accessibilityLabel="Tamam"
            backgroundColor={tone === 'success' ? '$green10' : '$brand'}
            borderColor="transparent"
            color="white"
            onPress={onClose}
            testID="order-cancel-result-done"
          >
            Tamam
          </AppButton>
        </KeyboardAwareSheetScrollView>
      </Sheet.Frame>
    </Sheet>
  );
}
