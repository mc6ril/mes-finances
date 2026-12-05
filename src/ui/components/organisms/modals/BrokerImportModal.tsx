import { formatDateFr } from '@/core/shared/format';
import type { Account, SavingsMovementKind } from '@/core/shared/model';
import { useBrokerImport } from '@/hooks/patrimoine/useBrokerImport';
import Amount from '@/ui/components/atoms/Amount';
import Badge from '@/ui/components/atoms/Badge';
import Button from '@/ui/components/atoms/Button';
import { Checkbox } from '@/ui/components/atoms/form/Checkbox';
import { Input } from '@/ui/components/atoms/form/Input';
import Text from '@/ui/components/atoms/Text';
import Notice from '@/ui/components/molecules/feedback/Notice';
import { Field } from '@/ui/components/molecules/form/Field';
import FilePickerButton from '@/ui/components/molecules/form/FilePickerButton';
import { Modal } from '@/ui/components/molecules/overlays/Modal';
import { MOVEMENT_LABELS } from '@/ui/constants';
import { cx } from '@/ui/design-system/cx';
import { importButtonLabel, replaceManualLabel, STATUS_LABELS } from '@/ui/labels/patrimoine/brokerImport';

const SIGN: Record<SavingsMovementKind, 1 | -1> = { versement: 1, interets: 1, retrait: -1, frais: -1 };

type BrokerImportModalProps = { account: Account; onClose: () => void };

const BrokerImportModal = ({ account, onClose }: BrokerImportModalProps) => {
  const { plan, error, choices, change, readFile, confirm } = useBrokerImport(account, onClose);
  const toImport = plan?.rows.filter((row) => row.status === 'nouveau').length ?? 0;
  const manualTotal =
    plan?.manual.reduce((sum, movement) => sum + SIGN[movement.kind] * movement.amount, 0) ?? 0;

  return (
    <Modal
      title={`Importer un export Trade Republic · ${account.name}`}
      onClose={onClose}
      size="xl"
      footer={
        <>
          <Button onClick={onClose}>Annuler</Button>
          {plan && (
            <Button variant="primary" onClick={() => void confirm()}>
              {importButtonLabel(toImport)}
            </Button>
          )}
        </>
      }
    >
      {!plan && (
        <div className="flex flex-col items-start gap-4">
          <Text variant="muted">
            Sur le site Trade Republic : Transactions → Exporter (CSV). Le fichier est lu dans ton navigateur
            ; seuls les versements, dividendes et frais sont enregistrés, ni nom ni IBAN.
          </Text>
          <FilePickerButton
            label="Choisir l’export CSV"
            accept=".csv,text/csv"
            onFile={(file) => void readFile(file)}
          />
        </div>
      )}

      {plan && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 @lg:grid-cols-4">
            <Total label="Versements" cents={plan.totals.deposits} />
            <Total label="Retraits" cents={-plan.totals.withdrawals} />
            <Total label="Dividendes / intérêts" cents={plan.totals.income} />
            <Total label="Frais et taxes" cents={-plan.totals.fees} />
          </div>

          {plan.manual.length > 0 && (
            <Notice>
              <Checkbox
                checked={choices.replaceManual}
                onChange={(replaceManual) => change({ replaceManual })}
              >
                {replaceManualLabel(plan.manual.length, manualTotal)}
              </Checkbox>
              <Text variant="small" className="mt-1">
                Le fichier détaille chaque frais et dividende ; garder aussi tes saisies les compterait deux
                fois.
              </Text>
            </Notice>
          )}

          {plan.openingAdjustment && (
            <Notice>
              <Checkbox
                checked={choices.adjustOpening}
                onChange={(adjustOpening) => change({ adjustOpening })}
              >
                Faire démarrer le compte le {formatDateFr(plan.openingAdjustment.openingDate)} avec un solde
                initial de 0 €
              </Checkbox>
              <Text variant="small" className="mt-1">
                Ouvert aujourd’hui le {formatDateFr(account.openingDate)} avec{' '}
                <Amount cents={account.openingBalance} /> : les mouvements antérieurs seraient ignorés.
              </Text>
            </Notice>
          )}

          <div className="grid grid-cols-1 gap-3 @lg:grid-cols-3">
            <Field label="Valeur actuelle du compte (€)" hint="Facultatif : titres + espèces">
              <Input
                value={choices.value}
                onChange={(value) => change({ value })}
                inputMode="decimal"
                placeholder="0,00"
              />
            </Field>
            <Field label="À la date du">
              <Input type="date" value={choices.valueDate} onChange={(valueDate) => change({ valueDate })} />
            </Field>
          </div>

          <ul className="divide-y divide-line">
            {plan.rows.map(({ draft, status }) => (
              <li
                key={draft.externalId}
                className={cx(
                  'flex items-center justify-between gap-3 py-2',
                  status !== 'nouveau' && 'opacity-60',
                )}
              >
                <div className="min-w-0">
                  <Text className="truncate">{MOVEMENT_LABELS[draft.kind]}</Text>
                  <Text variant="caption">{formatDateFr(draft.date)}</Text>
                </div>
                <div className="flex items-center gap-2">
                  {STATUS_LABELS[status] && <Badge>{STATUS_LABELS[status]}</Badge>}
                  <Amount cents={SIGN[draft.kind] * draft.amount} signed colored />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && <Text className="mt-3 text-negative">{error}</Text>}
    </Modal>
  );
};

type TotalProps = { label: string; cents: number };

const Total = ({ label, cents }: TotalProps) => (
  <div className="rounded-xl bg-surface-sunken-strong p-3">
    <Text variant="label">{label}</Text>
    <div className="mt-1 text-base font-semibold">
      <Amount cents={cents} signed colored />
    </div>
  </div>
);

export default BrokerImportModal;
