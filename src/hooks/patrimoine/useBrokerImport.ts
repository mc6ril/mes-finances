import { useCallback, useMemo, useState } from 'react';
import { type BrokerDraft, planBrokerImport } from '@/core/patrimoine/brokerImport';
import type { Account } from '@/core/shared/model';
import { useDataset, useFileUseCases, useFinanceUseCases } from '@/hooks/useFinance';
import { usePeriod } from '@/hooks/usePeriod';
import { useReport } from '@/hooks/useReport';
import { errorMessage } from '@/ui/errorMessages';
import { INVALID_VALUE, importedMessage } from '@/ui/labels/patrimoine/brokerImport';
import { type BrokerImportChoices, brokerImportRequest } from './brokerImport';

/** Import d'un export Trade Republic : lecture du fichier, vérification, puis enregistrement. */
export const useBrokerImport = (account: Account, onDone: () => void) => {
  const dataset = useDataset();
  const files = useFileUseCases();
  const finance = useFinanceUseCases();
  const report = useReport();
  const { today } = usePeriod();
  const [drafts, setDrafts] = useState<BrokerDraft[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [choices, setChoices] = useState<BrokerImportChoices>({
    replaceManual: true,
    adjustOpening: true,
    value: '',
    valueDate: today,
  });

  const readFile = useCallback(
    async (file: File) => {
      setError(null);
      const parsed = await files.readBrokerExport(file);
      if (!parsed.ok) {
        setError(errorMessage(parsed.error));
        return;
      }
      setDrafts(parsed.value.drafts);
    },
    [files],
  );

  const plan = useMemo(
    () =>
      drafts
        ? planBrokerImport({
            drafts,
            account,
            movements: dataset.savingsMovements,
            transactions: dataset.transactions,
          })
        : null,
    [drafts, account, dataset.savingsMovements, dataset.transactions],
  );

  const confirm = async () => {
    if (!plan) {
      return;
    }
    const request = brokerImportRequest(plan, account, choices);
    if (!request.ok) {
      setError(INVALID_VALUE);
      return;
    }
    const replaced = request.value.replaced.length;
    if (
      await report(finance.importBrokerExport(request.value), (count) => importedMessage(count, replaced))
    ) {
      onDone();
    }
  };

  const change = useCallback(
    (patch: Partial<BrokerImportChoices>) => setChoices((current) => ({ ...current, ...patch })),
    [],
  );

  return { plan, error, choices, change, readFile, confirm };
};
