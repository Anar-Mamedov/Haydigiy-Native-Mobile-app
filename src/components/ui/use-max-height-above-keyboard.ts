import { useRef, useState } from 'react';
import { useWindowDimensions, type View } from 'react-native';
import { useSheetKeyboardHeight } from '@/components/ui/use-sheet-keyboard-height';

/**
 * Üstü ekranda sabit duran (ör. filtre çubuğunun altında açılan) panelin klavye açıkken
 * sığabileceği yükseklik. Panel kısalınca içindeki liste kayar, alttaki butonlar klavyenin
 * üstünde kalır. Klavye kapalıyken ya da panel henüz ölçülmemişken sınır yoktur.
 */
export function useMaxHeightAboveKeyboard() {
  const ref = useRef<View>(null);
  const [top, setTop] = useState<number | null>(null);
  const { height: windowHeight } = useWindowDimensions();
  const keyboardHeight = useSheetKeyboardHeight();

  const handleLayout = () => ref.current?.measureInWindow((_x, y) => setTop(y));

  return {
    ref,
    onLayout: handleLayout,
    maxHeight: keyboardHeight > 0 && top !== null ? windowHeight - keyboardHeight - top : undefined,
  };
}
