import { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, type NativeScrollEvent, type NativeSyntheticEvent, type View } from 'react-native';
import { useMotionAllowed } from './use-motion-allowed';

type StripAutoplayOptions = {
  /** Panelde "Otomatik kayma" açık mı. */
  enabled: boolean;
  delayMs: number;
  /** Bir kartlık kaydırma mesafesi (kart genişliği + aralık). */
  step: number;
  /** Son adım: bundan sonra şerit başa döner. */
  maxIndex: number;
  scrollToOffset: (offset: number) => void;
};

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

/** Şerit ekranda mı: her adımda bir kez ölçülür, ekran dışındaysa adım atlanır. */
function measureVisible(node: View, onVisible: () => void) {
  node.measureInWindow((_x, y, _width, height) => {
    const windowHeight = Dimensions.get('window').height;
    if (height > 0 && y + height > 0 && y < windowHeight) onVisible();
  });
}

/**
 * Ana sayfa şeridinin otomatik kayması (brif §2.3): `delayMs` aralığında bir kart ilerler, sona gelince başa döner.
 * Durur: parmak şeridin üzerindeyken, şerit ekranda değilken, başka ekran açıkken ya da uygulama arka plandayken;
 * "Hareketi Azalt" açıksa hiç kaymaz. `containerRef` şeridin kapsayıcısına, kaydırma olayları listeye verilir.
 */
export function useStripAutoplay({ enabled, delayMs, step, maxIndex, scrollToOffset }: StripAutoplayOptions) {
  const motionAllowed = useMotionAllowed();
  const containerRef = useRef<View>(null);
  const indexRef = useRef(0);
  const [dragging, setDragging] = useState(false);
  const running = enabled && motionAllowed && !dragging && maxIndex > 0 && step > 0;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const node = containerRef.current;
      if (!node) return;
      measureVisible(node, () => {
        indexRef.current = indexRef.current >= maxIndex ? 0 : indexRef.current + 1;
        scrollToOffset(indexRef.current * step);
      });
    }, delayMs);
    return () => clearInterval(timer);
  }, [delayMs, maxIndex, running, scrollToOffset, step]);

  const settle = useCallback(
    (offsetX: number) => {
      indexRef.current = step > 0 ? Math.min(maxIndex, Math.max(0, Math.round(offsetX / step))) : 0;
    },
    [maxIndex, step],
  );

  const onScrollBeginDrag = useCallback(() => setDragging(true), []);
  const onScrollEndDrag = useCallback(
    (event: ScrollEvent) => {
      settle(event.nativeEvent.contentOffset.x);
      setDragging(false);
    },
    [settle],
  );
  const onMomentumScrollEnd = useCallback((event: ScrollEvent) => settle(event.nativeEvent.contentOffset.x), [settle]);

  return { containerRef, onMomentumScrollEnd, onScrollBeginDrag, onScrollEndDrag };
}
