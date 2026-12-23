import { useSyncExternalStore } from 'react';
import { useContainer } from './useFinance';

/** Nouvelle version prête : `apply` recharge l'app dessus. */
export const useAppUpdate = (): { ready: boolean; apply: () => Promise<void> } => {
  const { appUpdate } = useContainer();
  const ready = useSyncExternalStore(appUpdate.onChange, appUpdate.isReady);
  return { ready, apply: appUpdate.apply };
};
