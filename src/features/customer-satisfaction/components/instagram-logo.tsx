import { useId } from 'react';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { INSTAGRAM_GRADIENT, PHOTO_OVERLAY_TEXT_COLOR } from '@/lib/theme/colors';

type InstagramLogoProps = {
  size?: number;
  /** Fotoğraf üstünde okunur kalsın diye beyaz zemin (kart köşesindeki küçük logo). */
  backdrop?: boolean;
};

const STOP_OFFSETS = [0, 0.25, 0.5, 0.75, 1] as const;

/**
 * Renkli Instagram glifi (marka gradyanıyla). Süslemedir: ekran okuyucudan gizlidir, anlamı kartın
 * erişilebilirlik etiketi taşır.
 */
export function InstagramLogo({ size = 20, backdrop = false }: InstagramLogoProps) {
  const gradientId = `ig-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const paint = `url(#${gradientId})`;

  return (
    <Svg accessibilityElementsHidden height={size} importantForAccessibility="no-hide-descendants" viewBox="0 0 24 24" width={size}>
      <Defs>
        <LinearGradient id={gradientId} x1="0" x2="1" y1="1" y2="0">
          {INSTAGRAM_GRADIENT.map((color, index) => (
            <Stop key={color} offset={STOP_OFFSETS[index]} stopColor={color} />
          ))}
        </LinearGradient>
      </Defs>
      {backdrop ? <Rect fill={PHOTO_OVERLAY_TEXT_COLOR} height="22" rx="6" width="22" x="1" y="1" /> : null}
      <Rect fill="none" height="18" rx="5.2" stroke={paint} strokeWidth="2.2" width="18" x="3" y="3" />
      <Circle cx="12" cy="12" fill="none" r="4.1" stroke={paint} strokeWidth="2.2" />
      <Circle cx="17.2" cy="6.8" fill={paint} r="1.25" />
    </Svg>
  );
}
