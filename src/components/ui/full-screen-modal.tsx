import { PropsWithChildren } from 'react';
import { Modal } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack } from 'tamagui';

type FullScreenModalProps = PropsWithChildren<{
  open: boolean;
  /** Android geri tuşu. */
  onRequestClose: () => void;
  testID?: string;
}>;

/**
 * Alttan açılan tam ekran yüzey: güvenli alan boşlukları, tema zemini ve klavye burada çözülür.
 *
 * İçerik klavye açılınca onun üstünde kalan yüksekliğe sığar; kaydırılan liste ve altındaki sabit
 * buton şeridi birlikte yukarı çıkar, çağıran ekranın klavye için bir şey yapması gerekmez. Alt
 * güvenli alan klavyenin altında kaldığı için kaçınma yüksekliğinden düşülür; yoksa şerit ile
 * klavye arasında boş bant kalırdı.
 */
export function FullScreenModal({ children, onRequestClose, open, testID }: FullScreenModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      animationType="slide"
      navigationBarTranslucent
      onRequestClose={onRequestClose}
      presentationStyle="fullScreen"
      statusBarTranslucent
      testID={testID}
      visible={open}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <YStack backgroundColor="$background" flex={1}>
          <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={-insets.bottom} style={{ flex: 1 }}>
            <YStack flex={1} paddingBottom={insets.bottom} paddingTop={insets.top}>
              {children}
            </YStack>
          </KeyboardAvoidingView>
        </YStack>
      </GestureHandlerRootView>
    </Modal>
  );
}
