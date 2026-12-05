import type { ThemePreference } from '@/core/shared/model';
import { CHART_INK, SERIES_DARK, SERIES_LIGHT } from '@/ui/design-system/tokens';

const QUERY = '(prefers-color-scheme: dark)';

export type ResolvedTheme = 'light' | 'dark';

export const subscribeToScheme = (listener: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
};

export const systemPrefersDark = () => window.matchMedia(QUERY).matches;

export const resolveTheme = (preference: ThemePreference, systemDark: boolean): ResolvedTheme => {
  if (preference === 'system') {
    return systemDark ? 'dark' : 'light';
  }
  return preference;
};

export const applyTheme = (theme: ResolvedTheme): void => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
  // Barre d'état du téléphone (app installée) et barre du navigateur : couleur du fond de page.
  const page = getComputedStyle(document.documentElement).getPropertyValue('--color-page').trim();
  if (page) {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', page);
  }
};

export const chartThemeOf = (theme: ResolvedTheme) => {
  if (theme === 'dark') {
    return { series: SERIES_DARK, ink: CHART_INK.dark };
  }
  return { series: SERIES_LIGHT, ink: CHART_INK.light };
};
