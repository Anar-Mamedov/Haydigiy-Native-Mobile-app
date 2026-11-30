import { useIsFocused } from 'expo-router';
import { useAppActive } from './use-app-active';
import { useReduceMotion } from './use-reduce-motion';

/**
 * Zamanlayıcıyla ilerleyen içerik (şerit kayması, dönen kareler) için ortak koşul: ekran odakta, uygulama ön
 * planda ve "Hareketi Azalt" kapalı.
 */
export function useMotionAllowed(): boolean {
  const focused = useIsFocused();
  const appActive = useAppActive();
  const reduceMotion = useReduceMotion();
  return focused && appActive && !reduceMotion;
}
