import { ok, type Result } from '../shared/errors';
import { formatEuros } from '../shared/format';
import type { Account, SavingsMovement, Valuation } from '../shared/model';
import { agreed, type Draft, type FinanceDeps, plural, withId } from './shared';

export type BrokerImport = {
  account: Account;
  movements: Draft<SavingsMovement>[];
  /** Saisies manuelles que le fichier remplace. */
  replaced: SavingsMovement[];
  openingPatch: Pick<Account, 'openingDate' | 'openingBalance'> | null;
  valuation: Draft<Valuation> | null;
};

const IMPORT_ENTITY = 'Import Trade Republic';

export const createSavingsUseCases = ({ gateway, newId }: FinanceDeps) => {
  const saveMovement = async (draft: Draft<SavingsMovement>): Promise<Result<void>> => {
    const { entity, isNew } = withId(draft, newId);
    return gateway.upsert('savingsMovements', [entity], {
      action: isNew ? 'creation' : 'modification',
      entity: 'Mouvement d’épargne',
      summary: `${entity.kind} ${formatEuros(entity.amount)}`,
    });
  };

  const deleteMovement = (movement: SavingsMovement): Promise<Result<void>> =>
    gateway.remove('savingsMovements', [movement.id], {
      action: 'suppression',
      entity: 'Mouvement d’épargne',
      summary: formatEuros(movement.amount),
    });

  const saveValuation = async (draft: Draft<Valuation>): Promise<Result<void>> => {
    const { entity, isNew } = withId(draft, newId);
    return gateway.upsert('valuations', [entity], {
      action: isNew ? 'creation' : 'modification',
      entity: 'Valorisation',
      summary: `${entity.date} : ${formatEuros(entity.value)}`,
    });
  };

  const deleteValuation = (valuation: Valuation): Promise<Result<void>> =>
    gateway.remove('valuations', [valuation.id], {
      action: 'suppression',
      entity: 'Valorisation',
      summary: valuation.date,
    });

  /** Étape par étape ; les saisies remplacées ne partent qu'une fois les mouvements enregistrés. */
  const importBrokerExport = async ({
    account,
    movements,
    replaced,
    openingPatch,
    valuation,
  }: BrokerImport): Promise<Result<number>> => {
    if (openingPatch) {
      const updated = await gateway.upsert('accounts', [{ ...account, ...openingPatch }], {
        action: 'import',
        entity: IMPORT_ENTITY,
        summary: `${account.name} : ouverture au ${openingPatch.openingDate}`,
      });
      if (!updated.ok) {
        return updated;
      }
    }
    if (valuation) {
      const saved = await gateway.upsert('valuations', [withId(valuation, newId).entity], {
        action: 'import',
        entity: IMPORT_ENTITY,
        summary: `${account.name} : valorisation ${formatEuros(valuation.value)}`,
      });
      if (!saved.ok) {
        return saved;
      }
    }
    if (movements.length > 0) {
      const saved = await gateway.upsert(
        'savingsMovements',
        movements.map((movement) => withId(movement, newId).entity),
        {
          action: 'import',
          entity: IMPORT_ENTITY,
          summary: `${account.name} : ${plural(movements.length, 'mouvement')}`,
        },
      );
      if (!saved.ok) {
        return saved;
      }
    }
    if (replaced.length > 0) {
      const removed = await gateway.remove(
        'savingsMovements',
        replaced.map((movement) => movement.id),
        {
          action: 'suppression',
          entity: IMPORT_ENTITY,
          summary: `${account.name} : ${plural(replaced.length, 'saisie')} ${agreed(replaced.length, 'remplacée')}`,
        },
      );
      if (!removed.ok) {
        return removed;
      }
    }
    return ok(movements.length);
  };

  return { saveMovement, deleteMovement, saveValuation, deleteValuation, importBrokerExport };
};
