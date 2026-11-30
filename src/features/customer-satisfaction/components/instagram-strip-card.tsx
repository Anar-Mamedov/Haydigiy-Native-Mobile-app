import { Image } from 'expo-image';
import { YStack } from 'tamagui';
import type { InstagramPost } from '../types/customer-satisfaction.types';
import { instagramAccessibilityLabel } from '../utils/instagram-format';
import { InstagramCornerBadges } from './instagram-corner-badges';

const IMAGE_STYLE = { height: '100%', width: '100%' } as const;

type InstagramStripCardProps = {
  post: InstagramPost;
  onPress: (post: InstagramPost) => void;
  onImageError: (postId: string) => void;
};

/** Ana sayfa Instagram şeridi kartı (brif §2.4): yalnız 3:4 kapak (slayt/video yok), köşede tür simgesi ve renkli logo. */
export function InstagramStripCard({ post, onPress, onImageError }: InstagramStripCardProps) {
  return (
    <YStack
      accessibilityLabel={instagramAccessibilityLabel(post)}
      accessibilityRole="link"
      aspectRatio={3 / 4}
      backgroundColor="$color3"
      borderRadius={12}
      onPress={() => onPress(post)}
      overflow="hidden"
      pressStyle={{ opacity: 0.85 }}
      testID={`instagram-strip-card-${post.id}`}
      width="100%"
    >
      <Image
        accessibilityIgnoresInvertColors
        contentFit="cover"
        onError={() => onImageError(post.id)}
        recyclingKey={post.id}
        source={{ uri: post.imageUrl }}
        style={IMAGE_STYLE}
        transition={150}
      />
      <InstagramCornerBadges post={post} size={16} />
    </YStack>
  );
}
