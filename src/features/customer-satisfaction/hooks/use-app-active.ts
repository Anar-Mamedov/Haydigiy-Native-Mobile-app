import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

const subscribe = (onChange: () => void) => {
  const subscription = AppState.addEventListener('change', onChange);
  return () => subscription.remove();
};

const isActive = () => AppState.currentState === 'active' || AppState.currentState == null;

/** Uygulama ön planda mı: arka plandayken zamanlayıcıyla ilerleyen içerik durur. */
export function useAppActive(): boolean {
  return useSyncExternalStore(subscribe, isActive, isActive);
}
