import { styled, XStack, type GetProps } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { COMPACT_MAX_FONT_SCALE } from '@/lib/theme/font-scale';
import { formatDiscountAmount } from '../utils/product-price';

const BadgeFrame = styled(XStack, {
  name: 'SizeDiscountBadge',
  alignItems: 'center',
  backgroundColor: '$discountBadge',
  borderRadius: 999,
  flexShrink: 0,
  paddingHorizontal: 5,
  paddingVertical: 1,
  pointerEvents: 'none',
  position: 'absolute',
});

export type SizeDiscountBadgeProps = GetProps<typeof BadgeFrame> & {
  /** O beden seçilince görülen toplam indirim (TL). Yoksa ya da pozitif değilse rozet çizilmez. */
  amount: number | undefined;
};

/**
 * Beden çipinin köşesine taşan "-230 TL" rozeti. Eksi işareti, tutarın bedenin fiyatı sanılmasını
 * önler. Ekran okuyucu tutarı çipin kendi etiketinden okur. Yerini (`top`/`right`) çağıran verir.
 */
export function SizeDiscountBadge({ amount, ...frameProps }: SizeDiscountBadgeProps) {
  const label = formatDiscountAmount(amount);
  if (!label) return null;

  return (
    <BadgeFrame {...frameProps}>
      <Paragraph
        color="white"
        fontSize={10}
        fontWeight="800"
        lineHeight={13}
        maxFontSizeMultiplier={COMPACT_MAX_FONT_SCALE}
        numberOfLines={1}
      >
        -{label}
      </Paragraph>
    </BadgeFrame>
  );
}
