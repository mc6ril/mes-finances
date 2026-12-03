/** Style commun des champs de saisie (texte, liste, zone de texte). */
export const CONTROL =
  'h-10 w-full rounded-lg border border-line-field bg-surface-field px-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent-bright focus:outline-hidden focus:ring-2 focus:ring-accent-bright/20';

/**
 * Surface d'une carte (Card, StatCard, carte cliquable). @container : son contenu se dispose
 * selon la largeur de la carte, pas celle de l'écran.
 */
export const SURFACE =
  '@container rounded-2xl border border-line-card bg-surface shadow-card dark:shadow-none';

/** Action présentée comme un lien (TextButton, lien des écrans de connexion). */
export const TEXT_LINK =
  'font-medium text-accent-ink underline-offset-2 hover:underline focus:outline-hidden focus-visible:underline disabled:opacity-60';
