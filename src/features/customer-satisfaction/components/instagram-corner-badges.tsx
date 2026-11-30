import { XStack } from 'tamagui';
import { Clapperboard, Copy, Play } from '@/components/ui/icons';
import { PHOTO_OVERLAY_TEXT_COLOR } from '@/lib/theme/colors';
import type { InstagramPost } from '../types/customer-satisfaction.types';
import { instagramTileKind } from '../utils/instagram-format';
import { InstagramLogo } from './instagram-logo';

type InstagramCornerBadgesProps = {
  post: Pick<InstagramPost, 'type' | 'isReel'>;
  size?: number;
};

/**
 * Kartın sağ üst köşesi: Reels/video/çoklu gönderi simgesi ve yanında küçük renkli Instagram logosu.
 * Uygulamada üzerine gelme (hover) olmadığı için logo sürekli görünür (brif §1.3, §2.4).
 */
export function InstagramCornerBadges({ post, size = 18 }: InstagramCornerBadgesProps) {
  const kind = instagramTileKind(post);
  const iconSize = size - 2;

  return (
    <XStack alignItems="center" gap={6} pointerEvents="none" position="absolute" right={6} top={6}>
      {kind === 'reel' ? <Clapperboard color={PHOTO_OVERLAY_TEXT_COLOR} size={iconSize} /> : null}
      {kind === 'video' ? <Play color={PHOTO_OVERLAY_TEXT_COLOR} fill={PHOTO_OVERLAY_TEXT_COLOR} size={iconSize} /> : null}
      {kind === 'carousel' ? <Copy color={PHOTO_OVERLAY_TEXT_COLOR} size={iconSize} /> : null}
      <InstagramLogo backdrop size={size} />
    </XStack>
  );
}
