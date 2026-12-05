import type { BrokerPlan } from '@/core/patrimoine/brokerImport';
import { parseFlexibleDate } from '@/core/shared/dates';
import type { Account } from '@/core/shared/model';
import { parseEuros } from '@/core/shared/money';
import type { BrokerImport } from '@/core/usecases/savings';

/** Choix de l'écran d'import, en plus du fichier lu. */
export type BrokerImportChoices = {
  replaceManual: boolean;
  adjustOpening: boolean;
  /** Valeur actuelle du compte saisie en euros ; vide pour ne pas valoriser. */
  value: string;
  valueDate: string;
};

export type BrokerImportRequest = { ok: true; value: BrokerImport } | { ok: false };

/** Ce que l'import enregistre : lignes nouvelles, saisies remplacées, ouverture et valorisation choisies. */
export const brokerImportRequest = (
  plan: BrokerPlan,
  account: Account,
  choices: BrokerImportChoices,
): BrokerImportRequest => {
  let valuation: BrokerImport['valuation'] = null;
  if (choices.value.trim()) {
    const value = parseEuros(choices.value);
    const date = parseFlexibleDate(choices.valueDate);
    if (value === null || value < 0 || !date) {
      return { ok: false };
    }
    valuation = { accountId: account.id, date, value };
  }
  return {
    ok: true,
    value: {
      account,
      movements: plan.rows
        .filter((row) => row.status === 'nouveau')
        .map(({ draft }) => ({
          accountId: account.id,
          date: draft.date,
          kind: draft.kind,
          amount: draft.amount,
          comment: draft.comment,
          externalId: draft.externalId,
        })),
      replaced: choices.replaceManual ? plan.manual : [],
      openingPatch: choices.adjustOpening ? plan.openingAdjustment : null,
      valuation,
    },
  };
};
