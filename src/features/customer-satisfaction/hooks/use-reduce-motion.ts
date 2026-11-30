import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Sistemde "Hareketi Azalt" açık mı: otomatik kayma ve dönen kareler o zaman hiç çalışmaz (brif §2.3). */
export function useReduceMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) setReduceMotion(enabled);
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduceMotion;
}
