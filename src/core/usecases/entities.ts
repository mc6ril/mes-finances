import {
  savingsAccountOfCategory,
  savingsCategoryOfAccount,
  savingsCategoryOfDeletedAccount,
} from '../budget/budget';
import { accountHasHistory, newAccountDraft } from '../comptes/accounts';
import { todayIso } from '../shared/dates';
import { fail, ok, type Result } from '../shared/errors';
import type { Account, AccountKind, Category, Cents, Goal } from '../shared/model';
import { type Draft, type FinanceDeps, withId } from './shared';

export const createEntityUseCases = ({ gateway, newId, now }: FinanceDeps) => {
  const saveAccount = async (draft: Draft<Account>): Promise<Result<void>> => {
    const { entity, isNew } = withId(draft, newId);
    const dataset = gateway.currentDataset();
    const previous = dataset?.accounts.find((account) => account.id === entity.id);
    const saved = await gateway.upsert('accounts', [entity], {
      action: isNew ? 'creation' : 'modification',
      entity: 'Compte',
      summary: entity.name,
    });
    const category = dataset && savingsCategoryOfAccount(entity, previous, dataset.categories, newId);
    if (!saved.ok || !category) {
      return saved;
    }
    return gateway.upsert('categories', [category], {
      action: isNew ? 'creation' : 'modification',
      entity: 'Catégorie',
      summary: category.name,
    });
  };

  /** Compte vierge du type donné, daté du jour : courant depuis Paramètres, épargne depuis Patrimoine. */
  const createAccount = (kind: AccountKind = 'courant', name = 'Nouveau compte'): Promise<Result<void>> =>
    saveAccount(newAccountDraft({ name, kind, openingBalance: 0, openingDate: todayIso(now()) }));

  /** « Pour démarrer » : solde du compte principal aujourd'hui, point de départ de tous les calculs. */
  const setMainOpeningBalance = async (openingBalance: Cents): Promise<Result<void>> => {
    const dataset = gateway.currentDataset();
    const main = dataset?.accounts.find((account) => account.id === dataset.settings.mainAccountId);
    if (!main) {
      return fail('data-not-loaded');
    }
    return saveAccount({ ...main, openingBalance, openingDate: todayIso(now()) });
  };

  /**
   * Supprime un compte qui n'a jamais servi, avec sa ligne d'épargne ; objectifs et règles d'import
   * qui le visaient sont gardés, détachés. Un compte avec un historique s'archive.
   */
  const deleteAccount = async (account: Account): Promise<Result<void>> => {
    const dataset = gateway.currentDataset();
    if (!dataset) {
      return fail('data-not-loaded');
    }
    if (account.id === dataset.settings.mainAccountId) {
      return fail('account-main-protected');
    }
    if (accountHasHistory(account, dataset)) {
      return fail('account-has-history');
    }
    const steps: (() => Promise<Result<void>>)[] = [
      () =>
        gateway.remove('accounts', [account.id], {
          action: 'suppression',
          entity: 'Compte',
          summary: account.name,
        }),
    ];
    const category = savingsCategoryOfDeletedAccount(account, dataset.accounts, dataset.categories);
    if (category) {
      steps.push(() =>
        gateway.remove('categories', [category.id], {
          action: 'suppression',
          entity: 'Catégorie',
          summary: category.name,
        }),
      );
    }
    const goals = dataset.goals
      .filter((goal) => goal.linkedAccountIds.includes(account.id))
      .map((goal) => ({
        ...goal,
        linkedAccountIds: goal.linkedAccountIds.filter((id) => id !== account.id),
      }));
    if (goals.length > 0) {
      steps.push(() =>
        gateway.upsert('goals', goals, { action: 'modification', entity: 'Objectif', summary: account.name }),
      );
    }
    const rules = dataset.settings.importRules;
    if (rules.some((rule) => rule.counterpartAccountId === account.id)) {
      const importRules = rules.map((rule) =>
        rule.counterpartAccountId === account.id ? { ...rule, counterpartAccountId: null } : rule,
      );
      steps.push(() => gateway.updateSettings({ importRules }, null));
    }
    for (const step of steps) {
      const result = await step();
      if (!result.ok) {
        return result;
      }
    }
    return ok(undefined);
  };

  const saveCategory = async (draft: Draft<Category>): Promise<Result<void>> => {
    const { entity, isNew } = withId(draft, newId);
    const dataset = gateway.currentDataset();
    const previous = dataset?.categories.find((category) => category.id === entity.id);
    const saved = await gateway.upsert('categories', [entity], {
      action: isNew ? 'creation' : 'modification',
      entity: 'Catégorie',
      summary: entity.name,
    });
    // Une catégorie d'épargne et son compte vont ensemble : l'archivage ou le nom suit.
    const account = dataset && savingsAccountOfCategory(entity, previous, dataset.accounts);
    if (!saved.ok || !account) {
      return saved;
    }
    return gateway.upsert('accounts', [account], {
      action: 'modification',
      entity: 'Compte',
      summary: account.name,
    });
  };

  const saveGoal = async (draft: Draft<Goal>): Promise<Result<void>> => {
    const { entity: goal, isNew } = withId(draft, newId);
    // Un apport ajouté dans le formulaire arrive sans identifiant.
    const entity: Goal = goal.plannedContributions
      ? {
          ...goal,
          plannedContributions: goal.plannedContributions.map((line) =>
            line.id ? line : { ...line, id: newId() },
          ),
        }
      : goal;
    return gateway.upsert('goals', [entity], {
      action: isNew ? 'creation' : 'modification',
      entity: 'Objectif',
      summary: entity.name,
    });
  };

  const deleteGoal = (goal: Goal): Promise<Result<void>> =>
    gateway.remove('goals', [goal.id], { action: 'suppression', entity: 'Objectif', summary: goal.name });

  return {
    saveAccount,
    deleteAccount,
    createAccount,
    setMainOpeningBalance,
    saveCategory,
    saveGoal,
    deleteGoal,
  };
};
