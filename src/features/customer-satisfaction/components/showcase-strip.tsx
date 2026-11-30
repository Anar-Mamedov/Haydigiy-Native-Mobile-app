import { type ReactElement, useCallback, useMemo, useRef, useState } from 'react';
import { Pressable } from 'react-native';
import { Image } from 'expo-image';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { ChevronRight } from '@/components/ui/icons';
import { PHOTO_OVERLAY_TEXT_COLOR, PHOTO_OVERLAY_TEXT_SHADOW } from '@/lib/theme/colors';
import { useStripAutoplay } from '../hooks/use-strip-autoplay';
import type { ShowcaseHeader } from '../types/customer-satisfaction.types';
import { ShowcaseTitle } from './showcase-title';

/** Ekranda ~2,3 kart: bir sonraki kartın kenarı görünür, kaydırılabildiği anlaşılır (brif §2.3). */
const VISIBLE_CARDS = 2.3;
const CARD_GAP = 10;
const BACKGROUND_PADDING = 12;
const BACKGROUND_STYLE = { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 } as const;

type ShowcaseStripProps<T> = {
  header: ShowcaseHeader;
  /** Bölümün satırdaki genişliği (ana sayfa ızgarasından). */
  width: number;
  data: readonly T[];
  keyExtractor: (item: T) => string;
  renderCard: (item: T) => ReactElement;
  onSeeAll: () => void;
  testID: string;
};

/** Kart genişliği ve kaydırma adımı, şeridin iç genişliğinden. */
export function stripMetrics(width: number, hasBackground: boolean, itemCount: number) {
  const innerWidth = Math.max(0, width - (hasBackground ? BACKGROUND_PADDING * 2 : 0));
  const cardWidth = Math.max(0, (innerWidth - CARD_GAP * 2) / VISIBLE_CARDS);
  const step = cardWidth + CARD_GAP;
  const fullyVisible = step > 0 ? Math.floor((innerWidth + CARD_GAP) / step) : itemCount;
  return { cardWidth, maxIndex: Math.max(0, itemCount - fullyVisible), step };
}

/**
 * Ana sayfa vitrin şeridi (Instagram / Popüler Yorumlar ortak iskeleti, brif §2.2–2.3): başlık + simge, "Tümünü gör",
 * parmakla kaydırılan tek sıra kart (kartlar arası yapışmalı), panelden açılırsa otomatik kayma ve arka plan resmi.
 */
export function ShowcaseStrip<T>({ header, width, data, keyExtractor, renderCard, onSeeAll, testID }: ShowcaseStripProps<T>) {
  const listRef = useRef<FlashListRef<T>>(null);
  const [backgroundBroken, setBackgroundBroken] = useState(false);
  const hasBackground = Boolean(header.backgroundImage) && !backgroundBroken;
  const light = header.titleColor === 'light';
  const { cardWidth, maxIndex, step } = stripMetrics(width, hasBackground, data.length);

  const scrollToOffset = useCallback((offset: number) => listRef.current?.scrollToOffset({ animated: true, offset }), []);
  const { containerRef, onMomentumScrollEnd, onScrollBeginDrag, onScrollEndDrag } = useStripAutoplay({ delayMs: header.autoplayDelay, enabled: header.autoplay, maxIndex, scrollToOffset, step });

  const Separator = useMemo(() => {
    function StripGap() {
      return <YStack width={CARD_GAP} />;
    }
    return StripGap;
  }, []);

  return (
    <YStack borderRadius={hasBackground ? 16 : 0} overflow="hidden" ref={containerRef} testID={testID} width={width}>
      {hasBackground && header.backgroundImage ? (
        <Image
          accessibilityIgnoresInvertColors
          contentFit="cover"
          onError={() => setBackgroundBroken(true)}
          source={{ uri: header.backgroundImage }}
          style={BACKGROUND_STYLE}
        />
      ) : null}
      <YStack gap={10} padding={hasBackground ? BACKGROUND_PADDING : 0} paddingVertical={hasBackground ? BACKGROUND_PADDING : 4}>
        <XStack alignItems="center" gap="$2" justifyContent="space-between">
          {header.title ? <ShowcaseTitle color={header.titleColor} icon={header.titleIcon} title={header.title} /> : <YStack flex={1} />}
          <Pressable accessibilityLabel={`${header.title || 'Bölüm'}: Tümünü gör`} accessibilityRole="link" hitSlop={8} onPress={onSeeAll}>
            {({ pressed }) => (
              <XStack alignItems="center" gap={2} opacity={pressed ? 0.7 : 1}>
                <Paragraph
                  color={light ? PHOTO_OVERLAY_TEXT_COLOR : '$brand'}
                  fontSize={12}
                  fontWeight="700"
                  textShadowColor={light ? PHOTO_OVERLAY_TEXT_SHADOW : undefined}
                  textShadowOffset={light ? { height: 1, width: 0 } : undefined}
                  textShadowRadius={light ? 2 : undefined}
                >
                  Tümünü gör
                </Paragraph>
                <ChevronRight color={light ? PHOTO_OVERLAY_TEXT_COLOR : '$brand'} size={14} />
              </XStack>
            )}
          </Pressable>
        </XStack>
        <FlashList
          ItemSeparatorComponent={Separator}
          data={data}
          decelerationRate="fast"
          disableIntervalMomentum
          horizontal
          keyExtractor={keyExtractor}
          onMomentumScrollEnd={onMomentumScrollEnd}
          onScrollBeginDrag={onScrollBeginDrag}
          onScrollEndDrag={onScrollEndDrag}
          ref={listRef}
          renderItem={({ item }) => <YStack width={cardWidth}>{renderCard(item)}</YStack>}
          showsHorizontalScrollIndicator={false}
          snapToInterval={step > 0 ? step : undefined}
        />
      </YStack>
    </YStack>
  );
}
