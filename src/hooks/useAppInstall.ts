import { useCallback, useSyncExternalStore } from 'react';
import type { AppInstallStatus } from '@/adapters/browser/BrowserAppInstall';
import { useContainer } from './useFinance';

export const useAppInstall = (): { status: AppInstallStatus; install: () => Promise<void> } => {
  const { appInstall } = useContainer();
  const subscribe = useCallback((listener: () => void) => appInstall.onChange(listener), [appInstall]);
  const status = useSyncExternalStore(subscribe, () => appInstall.status());
  return { status, install: () => appInstall.install() };
};
