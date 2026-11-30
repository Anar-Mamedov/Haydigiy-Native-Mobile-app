import { XStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { Camera, Heart, MessageCircle, Star } from '@/components/ui/icons';
import { DANGER_COLOR, PHOTO_OVERLAY_TEXT_COLOR, PHOTO_OVERLAY_TEXT_SHADOW, WARNING_COLOR } from '@/lib/theme/colors';
import type { ShowcaseTitleColor, ShowcaseTitleIcon } from '../types/customer-satisfaction.types';
import { InstagramLogo } from './instagram-logo';

const ICON_SIZE = 20;

function TitleIcon({ icon, color }: { icon: ShowcaseTitleIcon; color: ShowcaseTitleColor }) {
  const tone = color === 'light' ? PHOTO_OVERLAY_TEXT_COLOR : '$color';
  switch (icon) {
    case 'instagram':
      return <InstagramLogo size={ICON_SIZE} />;
    case 'star':
      // Lucide `fill` Tamagui token'ını çözmez; dolgu sabit renkle verilir (değerlendirme yıldızlarıyla aynı).
      return <Star color={WARNING_COLOR} fill={WARNING_COLOR} size={ICON_SIZE} />;
    case 'camera':
      return <Camera color={tone} size={ICON_SIZE} />;
    case 'heart':
      return <Heart color={DANGER_COLOR} fill={DANGER_COLOR} size={ICON_SIZE} />;
    case 'chat':
      return <MessageCircle color={tone} size={ICON_SIZE} />;
    default:
      return null;
  }
}

type ShowcaseTitleProps = {
  title: string;
  icon: ShowcaseTitleIcon;
  color: ShowcaseTitleColor;
};

/**
 * Şerit başlığı (panelden): düz metin (emoji olabilir), solunda seçilen simge. `light` = beyaz yazı + hafif gölge
 * (koyu arka plan resmi için), bilinmeyen değer `dark` sayılır.
 */
export function ShowcaseTitle({ title, icon, color }: ShowcaseTitleProps) {
  const light = color === 'light';
  return (
    <XStack alignItems="center" flex={1} gap={8}>
      <TitleIcon color={color} icon={icon} />
      <Paragraph
        accessibilityRole="header"
        color={light ? PHOTO_OVERLAY_TEXT_COLOR : '$color'}
        flex={1}
        fontSize={16}
        fontWeight="800"
        numberOfLines={1}
        textShadowColor={light ? PHOTO_OVERLAY_TEXT_SHADOW : undefined}
        textShadowOffset={light ? { height: 1, width: 0 } : undefined}
        textShadowRadius={light ? 2 : undefined}
      >
        {title}
      </Paragraph>
    </XStack>
  );
}
