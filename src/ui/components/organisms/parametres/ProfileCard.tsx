import type { WorkspaceKind } from '@/core/shared/model';
import { DEFAULT_HOUSEHOLD } from '@/core/shared/seed';
import { useDataset, useFinanceUseCases } from '@/hooks/useFinance';
import { useReport } from '@/hooks/useReport';
import Card from '@/ui/components/molecules/cards/Card';
import PreferenceRow from '@/ui/components/molecules/form/PreferenceRow';
import Segmented from '@/ui/components/molecules/Segmented';
import HouseholdSettings from './HouseholdSettings';

const ProfileCard = () => {
  const dataset = useDataset();
  const finance = useFinanceUseCases();
  const report = useReport();
  const { settings } = dataset;
  const changeKind = (kind: WorkspaceKind) =>
    void report(
      finance.updateSettings(
        kind === 'commun' ? { kind, household: settings.household ?? DEFAULT_HOUSEHOLD } : { kind },
        kind === 'commun' ? 'Espace commun' : 'Espace perso',
      ),
    );
  return (
    <Card title="Type d’espace et réglages">
      <div className="divide-y divide-line">
        <PreferenceRow label="Type d’espace" hint="Un compte commun se partage entre deux personnes.">
          <Segmented<WorkspaceKind>
            fillOnMobile
            value={settings.kind}
            label="Type d’espace"
            onChange={changeKind}
            options={[
              { value: 'perso', label: 'Compte perso' },
              { value: 'commun', label: 'Compte commun' },
            ]}
          />
        </PreferenceRow>
        {settings.kind === 'commun' && settings.household && (
          <HouseholdSettings household={settings.household} />
        )}
      </div>
    </Card>
  );
};

export default ProfileCard;
