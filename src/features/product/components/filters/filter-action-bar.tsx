import { XStack } from 'tamagui';
import { AppButton } from '@/components/ui/app-button';

interface FilterActionBarProps {
  canApply: boolean;
  onApply: () => void;
  /** Verilmezse yalnız Onayla çizilir (iç ekranda Temizle başlıktadır). */
  onClear?: () => void;
  canClear?: boolean;
}

const BUTTON_HEIGHT = 50;
const DISABLED_OPACITY = 0.5;

/** Filtre panellerinin alt şeridi: seçimler taslaktır, Onayla ile uygulanır. */
export function FilterActionBar({ canApply, canClear = true, onApply, onClear }: FilterActionBarProps) {
  return (
    <XStack backgroundColor="$background" borderTopColor="$borderColor" borderTopWidth={1} gap={12} padding={16}>
      {onClear ? (
        <AppButton
          backgroundColor="$background"
          disabled={!canClear}
          flex={1}
          height={BUTTON_HEIGHT}
          onPress={onClear}
          opacity={canClear ? 1 : DISABLED_OPACITY}
        >
          Temizle
        </AppButton>
      ) : null}
      <AppButton
        backgroundColor="$brand"
        borderColor="transparent"
        color="white"
        disabled={!canApply}
        flex={1}
        height={BUTTON_HEIGHT}
        onPress={onApply}
        opacity={canApply ? 1 : DISABLED_OPACITY}
        pressStyle={{ opacity: 0.85 }}
      >
        Onayla
      </AppButton>
    </XStack>
  );
}
