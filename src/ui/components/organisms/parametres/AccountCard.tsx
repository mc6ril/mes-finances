import { Download, LogOut, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { userLabel } from '@/core/auth/model';
import type { ThemePreference } from '@/core/shared/model';
import { useAppInstall } from '@/hooks/useAppInstall';
import { useAuthUseCases, useCurrentUser } from '@/hooks/useAuth';
import { useContainer } from '@/hooks/useFinance';
import { useReport } from '@/hooks/useReport';
import { usePreferences } from '@/hooks/useTheme';
import Badge from '@/ui/components/atoms/Badge';
import Button from '@/ui/components/atoms/Button';
import Card from '@/ui/components/molecules/cards/Card';
import SettingRow from '@/ui/components/molecules/form/PreferenceRow';
import Segmented from '@/ui/components/molecules/Segmented';
import DeleteAccountModal from '@/ui/components/organisms/modals/DeleteAccountModal';

const PROVIDER_LABELS = { password: 'E-mail et mot de passe', google: 'Google' } as const;

const ThemePicker = () => {
  const { theme } = usePreferences();
  const { preferences } = useContainer();
  const report = useReport();
  return (
    <SettingRow label="Thème" hint="Propre à ton compte, sur tous tes appareils.">
      <Segmented<ThemePreference>
        fillOnMobile
        value={theme}
        label="Thème"
        onChange={(choice) => void report(preferences.setTheme(choice))}
        options={[
          { value: 'system', label: 'Système' },
          { value: 'light', label: 'Clair' },
          { value: 'dark', label: 'Sombre' },
        ]}
      />
    </SettingRow>
  );
};

const InstallRow = () => {
  const { status, install } = useAppInstall();
  if (status === 'available') {
    return (
      <SettingRow
        label="Installer l’application"
        hint="Ajoute Mes finances aux applications de cet appareil."
      >
        <Button icon={Download} onClick={() => void install()}>
          Installer
        </Button>
      </SettingRow>
    );
  }
  if (status === 'manual') {
    return (
      <SettingRow
        label="Installer l’application"
        hint="Sur iPhone et iPad : ouvre le menu Partager du navigateur, puis choisis « Sur l’écran d’accueil »."
      />
    );
  }
  return null;
};

const AccountCard = () => {
  const user = useCurrentUser();
  const auth = useAuthUseCases();
  const report = useReport();
  const [deleting, setDeleting] = useState(false);
  const methods = user.providers.map((provider) => PROVIDER_LABELS[provider]).join(' · ');

  return (
    <Card title="Mon compte">
      <div className="divide-y divide-line">
        <SettingRow
          label={userLabel(user)}
          hint={
            <span className="flex flex-wrap items-center gap-2">
              {user.email}
              {methods && <Badge>{methods}</Badge>}
            </span>
          }
        />
        <ThemePicker />
        <InstallRow />
        <SettingRow label="Déconnexion" hint="Tu devras te reconnecter pour accéder à tes comptes.">
          <Button icon={LogOut} onClick={() => void report(auth.signOut())}>
            Se déconnecter
          </Button>
        </SettingRow>
        <SettingRow
          label="Supprimer mon compte"
          hint="Supprime définitivement ton compte et tes espaces ; un espace commun partagé reste à la personne invitée."
        >
          <Button variant="danger" icon={Trash2} onClick={() => setDeleting(true)}>
            Supprimer…
          </Button>
        </SettingRow>
      </div>
      {deleting && <DeleteAccountModal user={user} onClose={() => setDeleting(false)} />}
    </Card>
  );
};

export default AccountCard;
