import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { XStack, YStack } from 'tamagui';
import { PHOTO_OVERLAY_TEXT_COLOR } from '@/lib/theme/colors';
import type { InstagramPost } from '../types/customer-satisfaction.types';
import { instagramAccessibilityLabel, nextFrame, slideOffsetMs } from '../utils/instagram-format';
import { InstagramCornerBadges } from './instagram-corner-badges';

const SLIDE_MS = 3000;
const IMAGE_STYLE = { height: '100%', width: '100%' } as const;

type InstagramTileProps = {
  post: InstagramPost;
  /** Listedeki sırası: çoklu gönderiler aynı anda dönmesin diye başlangıç kaydırılır. */
  position: number;
  /** Kart ekrandayken, ekran odaktayken ve hareket azaltma kapalıyken çoklu gönderi döner. */
  animate: boolean;
  onPress: (post: InstagramPost) => void;
  onImageError: (postId: string) => void;
};

/** Çoklu gönderi ~3 sn'de bir kare ilerler; `animate` kapalıyken bekler. */
function useAutoFrame(count: number, position: number, animate: boolean) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (count <= 1 || !animate) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      setFrame((current) => nextFrame(current, count));
      interval = setInterval(() => setFrame((current) => nextFrame(current, count)), SLIDE_MS);
    }, SLIDE_MS + slideOffsetMs(position));
    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [animate, count, position]);
  return [frame, setFrame] as const;
}

/**
 * Müşteri Memnuniyeti ekranındaki Instagram kartı (brif §1.3): dikey 3:4 kapak, köşede tür simgesi ve sürekli
 * renkli logo. Video kendiliğinden oynamaz (veri tasarrufu). Kapağı yüklenemeyen kart listeden çıkarılır.
 * Liste hücresi yeniden kullanılırken kare durumu taşınmasın diye çağıran taraf `key={post.id}` verir.
 */
export function InstagramTile({ post, position, animate, onPress, onImageError }: InstagramTileProps) {
  const count = post.frames.length;
  const [frame, setFrame] = useAutoFrame(count, position, animate);
  const current = post.frames[Math.min(frame, count - 1)];

  return (
    <YStack
      accessibilityLabel={instagramAccessibilityLabel(post)}
      accessibilityRole="link"
      aspectRatio={3 / 4}
      backgroundColor="$color3"
      onPress={() => onPress(post)}
      overflow="hidden"
      pressStyle={{ opacity: 0.85 }}
      testID={`instagram-tile-${post.id}`}
      width="100%"
    >
      <Image
        accessibilityIgnoresInvertColors
        alt={current.altText ?? ''}
        contentFit="cover"
        // Kapak yüklenemezse kart düşer; çoklu gönderinin sonraki karesi yüklenemezse ilk kareye dönülür.
        onError={() => (frame === 0 ? onImageError(post.id) : setFrame(0))}
        recyclingKey={`${post.id}-${frame}`}
        source={{ uri: current.imageUrl }}
        style={IMAGE_STYLE}
        transition={150}
      />
      <InstagramCornerBadges post={post} />
      {count > 1 ? (
        <XStack bottom={8} gap={4} justifyContent="center" left={0} pointerEvents="none" position="absolute" right={0}>
          {post.frames.map((item, index) => (
            <YStack
              backgroundColor={PHOTO_OVERLAY_TEXT_COLOR}
              borderRadius={3}
              height={6}
              key={`${item.imageUrl}-${index}`}
              opacity={index === frame ? 1 : 0.5}
              width={6}
            />
          ))}
        </XStack>
      ) : null}
    </YStack>
  );
}
