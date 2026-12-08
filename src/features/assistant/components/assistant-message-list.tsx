import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { Keyboard, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useReanimatedFocusedInput, type KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Spinner, XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { KeyboardAwareFormScrollView } from '@/components/ui/keyboard-aware-form-scroll-view';
import type { AssistantTexts } from '@/types/assistant.types';
import { useAssistantStore } from '../store/use-assistant-store';
import { AssistantMessageItem } from './assistant-message-item';

const NEAR_BOTTOM_PX = 96;
/** Listedeki odaklı alan ile klavyeye yapışan alt şerit arasında kalan boşluk. */
const FOCUSED_INPUT_GAP = 16;

/**
 * Yazı kutusu (liste DIŞINDAKİ alan) odaklanınca: müşteri sohbetin sonundaysa son mesajlar klavyenin
 * üstüne kaydırılır (sohbet uygulaması davranışı). Listedeki bir alan odaklandıysa kaydırma
 * `KeyboardAwareScrollView`'a bırakılır; yoksa uzun formda odaklı alan ekranın üstünden taşardı.
 */
function useLiftToEndForOutsideInput(scrollRef: RefObject<KeyboardAwareScrollViewRef | null>, nearBottom: RefObject<boolean>) {
  const { input } = useReanimatedFocusedInput();

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', () => {
      // Odaklı alanın en yakın kaydırıcısı bu liste mi (kütüphane aynı yerel kimliği verir).
      const listTarget = scrollRef.current?.getScrollableNode() ?? null;
      const focusedInList = input.value != null && input.value.parentScrollViewTarget === listTarget;
      if (!focusedInList && nearBottom.current) scrollRef.current?.scrollToEnd({ animated: true });
    });
    return () => subscription.remove();
  }, [input, nearBottom, scrollRef]);
}

function TypingIndicator({ label }: { label: string }) {
  return (
    <XStack
      accessibilityLiveRegion="polite"
      alignItems="center"
      alignSelf="flex-start"
      backgroundColor="$color2"
      borderColor="$borderColor"
      borderRadius="$6"
      borderTopLeftRadius="$2"
      borderWidth={1}
      gap="$2"
      paddingHorizontal="$3.5"
      paddingVertical="$2.5"
      testID="assistant-typing"
    >
      <Spinner color="$brand" size="small" />
      <Paragraph color="$color11" fontSize={13}>
        {label}
      </Paragraph>
    </XStack>
  );
}

type AssistantMessageListProps = {
  texts: AssistantTexts;
  /** Klavyeye yapışan alt şeridin (konum yolu + yazı kutusu) yüksekliği; klavye açıkken listenin altını örter. */
  bottomBarHeight: number;
};

/**
 * Sohbet listesi. Balonlar gezinmeyle SİLİNMEZ, birikir (kural 17). Yeni mesaj geldiğinde liste
 * her zaman en alta kayar (web `0aae36636`); içerik sonradan büyüdüğünde (görsel yüklendi)
 * yalnız müşteri zaten alttaysa altta kalır, yukarıda okuyorsa yeri bozulmaz. Listede yazı alanı
 * olabildiği için (memnuniyet yorumu, geri bildirim formu) paylaşılan klavye uyumlu kaydırıcıyla çizilir.
 *
 * Klavye payı: liste küçülmez; alt şerit klavyeyle birlikte (alt güvenli alan kadar eksik) yukarı çıkar.
 * Pay da o kadar eksik verilir ki listenin sonu şeridin üstüne denk gelsin, altta boşluk kalmasın.
 */
export function AssistantMessageList({ texts, bottomBarHeight }: AssistantMessageListProps) {
  const messages = useAssistantStore((state) => state.messages);
  const busy = useAssistantStore((state) => state.busy);
  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);
  const nearBottom = useRef(true);
  const seenCount = useRef(0);
  const insets = useSafeAreaInsets();
  useLiftToEndForOutsideInput(scrollRef, nearBottom);

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    nearBottom.current = contentSize.height - contentOffset.y - layoutMeasurement.height < NEAR_BOTTOM_PX;
  }, []);

  const handleContentSizeChange = useCallback(() => {
    const hasNewMessage = messages.length > seenCount.current;
    seenCount.current = messages.length;
    if (hasNewMessage || nearBottom.current) {
      scrollRef.current?.scrollToEnd({ animated: true });
      nearBottom.current = true;
    }
  }, [messages.length]);

  return (
    <YStack flex={1}>
      <KeyboardAwareFormScrollView
        bottomOffset={bottomBarHeight + FOCUSED_INPUT_GAP}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 0 }}
        extraKeyboardSpace={-insets.bottom}
        onContentSizeChange={handleContentSizeChange}
        onScroll={handleScroll}
        ref={scrollRef}
        scrollEventThrottle={32}
        showsVerticalScrollIndicator
        testID="assistant-message-list"
      >
        <YStack gap="$3" padding="$3" paddingBottom="$4">
          {messages.map((message) => (
            <AssistantMessageItem key={message.key} message={message} texts={texts} />
          ))}
          {busy ? <TypingIndicator label={texts.typing} /> : null}
        </YStack>
      </KeyboardAwareFormScrollView>
    </YStack>
  );
}
