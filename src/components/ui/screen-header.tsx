import { ComponentType, ReactNode } from 'react';
import { XStack } from 'tamagui';
import { type AppIconProps } from '@/components/ui/icons';
import { HeaderBackButton } from '@/components/ui/header-back-button';
import { Paragraph } from '@/components/ui/app-paragraph';

type ScreenHeaderProps = {
  title: string;
  onBack: () => void;
  /** Geri oku yerine çizilecek ikon (ör. tam ekran pencerede X); verilirse etiketi de verilmeli. */
  BackIcon?: ComponentType<AppIconProps>;
  backAccessibilityLabel?: string;
  /** Optional trailing element (e.g. an action button) pinned to the right edge. */
  right?: ReactNode;
};

/** Başlık ortada kalır ama soldaki 48dp'lik butonun ya da sağdaki aksiyonun altına girmez. */
const TITLE_SIDE_MARGIN = 36;
const TITLE_SIDE_MARGIN_WITH_ACTION = 64;

/**
 * Reusable back + centered title bar for stacked sub-screens. Theme-aware and
 * accessible so feature screens don't each re-implement their own header.
 */
export function ScreenHeader({ title, onBack, BackIcon, backAccessibilityLabel, right }: ScreenHeaderProps) {
  return (
    <XStack
      alignItems="center"
      backgroundColor="$background"
      borderBottomColor="$borderColor"
      borderBottomWidth={1}
      height={56}
      justifyContent="center"
      paddingHorizontal="$4"
      position="relative"
      width="100%"
    >
      <XStack left={0} position="absolute" zIndex={10}>
        <HeaderBackButton accessibilityLabel={backAccessibilityLabel} Icon={BackIcon} onPress={onBack} />
      </XStack>

      <Paragraph
        color="$color"
        flexShrink={1}
        fontSize={16}
        fontWeight="700"
        marginHorizontal={right ? TITLE_SIDE_MARGIN_WITH_ACTION : TITLE_SIDE_MARGIN}
        numberOfLines={1}
      >
        {title}
      </Paragraph>

      {right ? (
        <XStack position="absolute" right={8} zIndex={10}>
          {right}
        </XStack>
      ) : null}
    </XStack>
  );
}
