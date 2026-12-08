import { Image } from 'expo-image';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircleAlert, CircleCheck } from '@/components/ui/icons';
import { Button, Sheet, XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { AppSheetOverlay } from '@/components/ui/app-sheet-overlay';
import { KeyboardAwareSheetScrollView } from '@/components/ui/keyboard-aware-sheet-scroll-view';
import { SheetBottomCover } from '@/components/ui/sheet-bottom-cover';
import { useFitSheetMaxHeight } from '@/components/ui/use-fit-sheet-max-height';
import { AssistantOperationRating } from '@/features/assistant/components/resolution/assistant-operation-rating';
import { ReturnMethod } from '@/types/order.types';

const PTT_LOGO_URL = 'https://cdn.haydigiy.com/uploads/cargo-logos/ptt.png';
const SHEET_TOP_CLEARANCE = 24;
const MIN_BOTTOM_CONTENT_PADDING = 16;

type Props = {
  successMessage: string | null;
  errorMessage: string | null;
  isStorePickup: boolean;
  returnMethod: ReturnMethod;
  isRecreating: boolean;
  /** Form hâlâ gönderilebilir mi? "Yeniden dene" buna göre açılır. */
  canRetry: boolean;
  onCloseSuccess: () => void;
  onCloseError: () => void;
  onRecreatePtt: () => void;
  /** Genel hatada talebi aynı seçimlerle yeniden gönderir (web paritesi). */
  onRetry: () => void;
  /**
   * Asistan'dan gelinen iadenin `assistant_resolution` kimliği: sonucun hemen altında memnuniyet kartı.
   * Kart yorum alanı taşıdığı için iki sayfa da form sheet kalıbındadır (klavye ile yukarı kayar).
   */
  assistantRatingId?: string | null;
};

function SuccessInfo({
  isStorePickup,
  returnMethod,
}: {
  isStorePickup: boolean;
  returnMethod: ReturnMethod;
}) {
  if (isStorePickup) {
    return (
      <YStack gap="$2">
        <Paragraph color="$color" fontSize={15} fontWeight="700" textAlign="center">
          Mağazaya İade Edilecek
        </Paragraph>
        <Paragraph color="$color10" fontSize={13} textAlign="center">
          Mağazadan alınan siparişler mağazaya iade edilmelidir.
        </Paragraph>
      </YStack>
    );
  }
  if (returnMethod === 'hepsijet') {
    return (
      <YStack gap="$2">
        <Paragraph color="$color" fontSize={15} fontWeight="700" textAlign="center">
          Hepsijet ile evden alım
        </Paragraph>
        <Paragraph color="$color10" fontSize={13}>
          Kurye, seçtiğiniz tarihte adresinizden iadenizi teslim alacaktır.
        </Paragraph>
        <Paragraph color="$color10" fontSize={13}>
          Lütfen ürünleri orijinal paketiyle hazır bulundurun.
        </Paragraph>
      </YStack>
    );
  }
  return (
    <YStack alignItems="center" gap="$2">
      <Image
        contentFit="contain"
        source={{ uri: PTT_LOGO_URL }}
        style={{ width: 80, height: 32 }}
      />
      <Paragraph color="$color" fontSize={15} fontWeight="700" textAlign="center">
        PTT Kargo ile gönderilecek
      </Paragraph>
      <Paragraph color="$color10" fontSize={13}>
        PTT Kargo şubelerinden iadenizi gönderebilirsiniz.
      </Paragraph>
      <Paragraph color="$color10" fontSize={13}>
        Kargonuzu şubeye teslim ederken iade kodunu görevliyle paylaşmanız yeterlidir.
      </Paragraph>
    </YStack>
  );
}

/** Success + error result sheets for the return flow (incl. the Hepsijet→PTT retry). */
export function ReturnResultSheets({
  successMessage,
  errorMessage,
  isStorePickup,
  returnMethod,
  isRecreating,
  canRetry,
  onCloseSuccess,
  onCloseError,
  onRecreatePtt,
  onRetry,
  assistantRatingId = null,
}: Props) {
  const insets = useSafeAreaInsets();
  const { height: frameHeight } = useSafeAreaFrame();
  const frameMaxHeight = useFitSheetMaxHeight();
  const normalizedError = (errorMessage ?? '').toLocaleLowerCase('tr-TR');
  const showRecreate =
    normalizedError.includes('hepsijet') && normalizedError.includes('sistemde kayıtlı');
  const contentMaxHeight = Math.max(frameHeight - insets.top - SHEET_TOP_CLEARANCE, 0);
  const bottomContentPadding = Math.max(insets.bottom, MIN_BOTTOM_CONTENT_PADDING);

  return (
    <>
      <Sheet
        dismissOnOverlayPress
        modal
        moveOnKeyboardChange
        onOpenChange={(open: boolean) => !open && onCloseSuccess()}
        open={successMessage !== null}
        snapPointsMode="fit"
      >
        <AppSheetOverlay />
        <Sheet.Frame
          adjustPaddingForOffscreenContent
          backgroundColor="$background"
          borderTopLeftRadius="$6"
          borderTopRightRadius="$6"
          maxHeight={frameMaxHeight}
          overflow="visible"
          testID="return-success-sheet-frame"
        >
          <SheetBottomCover testID="return-success-sheet-bottom-cover" />
          <KeyboardAwareSheetScrollView
            contentContainerStyle={{ gap: 16, padding: 20, paddingBottom: bottomContentPadding }}
            style={{ maxHeight: contentMaxHeight }}
            testID="return-success-sheet-scroll"
          >
            <YStack alignItems="center" gap="$2">
              <XStack
                alignItems="center"
                backgroundColor="$green2"
                borderRadius={100}
                height={56}
                justifyContent="center"
                width={56}
              >
                <CircleCheck color="$green10" size={32} />
              </XStack>
              <Paragraph color="$color" fontSize={18} fontWeight="800">
                Başarılı
              </Paragraph>
            </YStack>
            <YStack backgroundColor="$backgroundHover" borderRadius="$4" padding="$3">
              <Paragraph color="$color" fontSize={13} textAlign="center">
                {successMessage}
              </Paragraph>
            </YStack>
            <AssistantOperationRating resolutionId={assistantRatingId} />
            <YStack backgroundColor="$blue2" borderColor="$blue6" borderRadius="$4" borderWidth={1} gap="$2" padding="$3">
              <SuccessInfo isStorePickup={isStorePickup} returnMethod={returnMethod} />
            </YStack>
            <Button
              accessibilityLabel="Siparişlerime dön"
              backgroundColor="$green10"
              borderRadius="$4"
              height={46}
              onPress={onCloseSuccess}
              pressStyle={{ opacity: 0.85 }}
            >
              <Paragraph color="white" fontWeight="700">
                Siparişlerime dön
              </Paragraph>
            </Button>
          </KeyboardAwareSheetScrollView>
        </Sheet.Frame>
      </Sheet>

      <Sheet
        dismissOnOverlayPress
        modal
        moveOnKeyboardChange
        onOpenChange={(open: boolean) => !open && onCloseError()}
        open={errorMessage !== null}
        snapPointsMode="fit"
      >
        <AppSheetOverlay />
        <Sheet.Frame
          adjustPaddingForOffscreenContent
          backgroundColor="$background"
          borderTopLeftRadius="$6"
          borderTopRightRadius="$6"
          maxHeight={frameMaxHeight}
          overflow="visible"
          testID="return-error-sheet-frame"
        >
          <SheetBottomCover testID="return-error-sheet-bottom-cover" />
          <KeyboardAwareSheetScrollView
            contentContainerStyle={{ gap: 12, padding: 20, paddingBottom: bottomContentPadding }}
            testID="return-error-sheet-scroll"
          >
            <XStack alignItems="center" gap="$2">
              <CircleAlert color="$red10" size={20} />
              <Paragraph color="$red10" fontSize={16} fontWeight="800">
                İşlem başarısız
              </Paragraph>
            </XStack>
            <Paragraph color="$color" fontSize={14}>
              {errorMessage}
            </Paragraph>
            <AssistantOperationRating resolutionId={assistantRatingId} />

            {showRecreate ? (
              <YStack gap="$3" paddingTop="$1">
                <YStack backgroundColor="$yellow2" borderColor="$yellow6" borderRadius="$4" borderWidth={1} padding="$3">
                  <Paragraph color="$yellow11" fontSize={12} lineHeight={18}>
                    HepsiJet üzerinden iade talebi oluşturulamıyor, iadenizi PTT üzerinden
                    oluşturabilirsiniz.
                  </Paragraph>
                </YStack>
                <Button
                  backgroundColor="$brand"
                  borderRadius="$4"
                  disabled={isRecreating}
                  height={44}
                  onPress={onRecreatePtt}
                  opacity={isRecreating ? 0.7 : 1}
                  pressStyle={{ opacity: 0.85 }}
                >
                  <Paragraph color="white" fontWeight="700">
                    {isRecreating ? 'Oluşturuluyor...' : 'PTT İade Talebi Oluştur'}
                  </Paragraph>
                </Button>
                <Button
                  backgroundColor="$background"
                  borderColor="$borderColor"
                  borderRadius="$4"
                  borderWidth={1}
                  disabled={isRecreating}
                  height={44}
                  onPress={onCloseError}
                  pressStyle={{ backgroundColor: '$backgroundHover' }}
                >
                  <Paragraph color="$color" fontWeight="600">
                    Kapat
                  </Paragraph>
                </Button>
              </YStack>
            ) : (
              <XStack gap="$2">
                <Button
                  accessibilityLabel="Yeniden dene"
                  accessibilityState={{ disabled: !canRetry }}
                  backgroundColor={canRetry ? '$brand' : '$color4'}
                  borderRadius="$4"
                  disabled={!canRetry}
                  flex={1}
                  height={44}
                  onPress={canRetry ? onRetry : undefined}
                  pressStyle={{ opacity: 0.85 }}
                >
                  <Paragraph color={canRetry ? 'white' : '$color10'} fontWeight="700">
                    Yeniden dene
                  </Paragraph>
                </Button>
                <Button
                  accessibilityLabel="Kapat"
                  backgroundColor="$background"
                  borderColor="$borderColor"
                  borderRadius="$4"
                  borderWidth={1}
                  flex={1}
                  height={44}
                  onPress={onCloseError}
                  pressStyle={{ backgroundColor: '$backgroundHover' }}
                >
                  <Paragraph color="$color" fontWeight="600">
                    Kapat
                  </Paragraph>
                </Button>
              </XStack>
            )}
          </KeyboardAwareSheetScrollView>
        </Sheet.Frame>
      </Sheet>
    </>
  );
}
