import { ScrollView } from 'react-native';
import { H3, XStack, YStack } from 'tamagui';
import { AppButton } from '@/components/ui/app-button';
import { Paragraph } from '@/components/ui/app-paragraph';

type AgeVerificationPromptProps = {
  /** "Evet": ürün gösterilir. */
  onConfirm: () => void;
  /** "Hayır": ürün gösterilmeden sayfadan çıkılır. */
  onReject: () => void;
};

const BADGE_SIZE = 72;

/**
 * Yetişkin ürünlerinde ürün içeriğinin YERİNE çizilen yaş onayı (web `ProductAgeGate` ile aynı metin).
 * Üstüne açılan bir pencere değildir; onay gelmeden ürünün görseli ve bilgileri ekranda hiç bulunmaz.
 */
export function AgeVerificationPrompt({ onConfirm, onReject }: AgeVerificationPromptProps) {
  return (
    // Büyük yazı boyutunda ya da kısa ekranda düğmeler ekran dışında kalmasın diye kaydırılabilir.
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
      showsVerticalScrollIndicator={false}
      testID="age-verification-prompt"
    >
      <YStack alignItems="center" gap="$4" padding="$5">
        <YStack
          accessibilityElementsHidden
          alignItems="center"
          borderColor="$brand"
          borderRadius={BADGE_SIZE / 2}
          borderWidth={2}
          height={BADGE_SIZE}
          importantForAccessibility="no-hide-descendants"
          justifyContent="center"
          width={BADGE_SIZE}
        >
          <Paragraph color="$brand" fontSize={22} fontWeight="800" maxFontSizeMultiplier={1}>
            +18
          </Paragraph>
        </YStack>

        <YStack gap="$2">
          <H3 color="$color" textAlign="center">
            18 yaşından büyük müsünüz?
          </H3>
          <Paragraph color="$color10" textAlign="center">
            Bu ürün yetişkinlere yöneliktir. Ürünü görmek için 18 yaşından büyük olduğunuzu onaylamanız gerekir.
          </Paragraph>
        </YStack>

        <XStack alignSelf="stretch" gap="$3">
          <AppButton accessibilityLabel="Hayır" accessibilityRole="button" flex={1} onPress={onReject}>
            Hayır
          </AppButton>
          <AppButton
            accessibilityLabel="Evet"
            accessibilityRole="button"
            backgroundColor="$brand"
            borderColor="$brand"
            color="white"
            flex={1}
            onPress={onConfirm}
            pressStyle={{ backgroundColor: '$brand', opacity: 0.8 }}
          >
            Evet
          </AppButton>
        </XStack>
      </YStack>
    </ScrollView>
  );
}
