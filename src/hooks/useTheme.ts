import { useLayoutEffect, useSyncExternalStore } from 'react';
import type { UserPreferences } from '@/core/preferences/interface';
import {
  applyTheme,
  chartThemeOf,
  type ResolvedTheme,
  resolveTheme,
  subscribeToScheme,
  systemPrefersDark,
} from '@/ui/theme';
import { useContainer } from './useFinance';

export const usePreferences = (): UserPreferences => {
  const { preferences } = useContainer();
  return useSyncExternalStore(preferences.subscribe, preferences.getSnapshot);
};

export const useResolvedTheme = (): ResolvedTheme => {
  const systemDark = useSyncExternalStore(subscribeToScheme, systemPrefersDark);
  const { theme } = usePreferences();
  return resolveTheme(theme, systemDark);
};

export const useApplyTheme = (): void => {
  const theme = useResolvedTheme();
  useLayoutEffect(() => applyTheme(theme), [theme]);
};

export const useChartTheme = () => chartThemeOf(useResolvedTheme());
