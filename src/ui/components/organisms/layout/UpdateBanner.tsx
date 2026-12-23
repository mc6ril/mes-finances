import { RefreshCw } from 'lucide-react';
import { useAppUpdate } from '@/hooks/useAppUpdate';
import TextButton from '@/ui/components/atoms/TextButton';

/** Nouvelle version téléchargée : elle s'applique au rechargement, quand l'utilisateur le choisit. */
const UpdateBanner = () => {
  const { ready, apply } = useAppUpdate();
  if (!ready) {
    return null;
  }
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-info-surface px-4 py-2 text-center text-xs text-info-ink-deep"
    >
      <RefreshCw className="h-3.5 w-3.5" aria-hidden />
      Une nouvelle version de l’app est disponible.
      <TextButton onClick={() => void apply()}>Recharger</TextButton>
    </div>
  );
};

export default UpdateBanner;
