import { netSavedInMonth } from '@/core/budget/annual';
import {
  type BudgetLine,
  budgetLines,
  categoryActuals,
  effectiveBudget,
  effectiveYearBudget,
  type MonthTotals,
  monthTotals,
  plaisirAvailable,
  plaisirBudgetOf,
} from '@/core/budget/budget';
import { commonMonthOf, commonMonthSummary } from '@/core/commun/household';
import { activeSavingsAccounts } from '@/core/comptes/accounts';
import { accountBalanceAt } from '@/core/comptes/balances';
import { type PatrimoineContext, patrimoineAt } from '@/core/patrimoine/patrimoine';
import { addMonths, monthEnd, monthKeyOf } from '@/core/shared/dates';
import type {
  CategoryGroup,
  Cents,
  Dataset,
  IsoDate,
  MonthBudget,
  MonthKey,
  WorkspaceKind,
  YearBudget,
} from '@/core/shared/model';

export const budgetOf = (dataset: Dataset, month: MonthKey): MonthBudget | null => {
  const { budget, inheritedFrom } = effectiveBudget(dataset.budgets, month);
  const isDefined = inheritedFrom !== null || dataset.budgets.some((entry) => entry.month === month);
  if (!isDefined) {
    return null;
  }
  return budget;
};

export const budgetOriginOf = (dataset: Dataset, month: MonthKey): MonthKey | null =>
  effectiveBudget(dataset.budgets, month).inheritedFrom;

export const yearBudgetOf = (dataset: Dataset, year: string): YearBudget | null =>
  effectiveYearBudget(dataset.yearBudgets, year).budget;

export const yearBudgetOriginOf = (dataset: Dataset, year: string): string | null =>
  effectiveYearBudget(dataset.yearBudgets, year).inheritedFrom;

export const emptyBudget = (month: MonthKey): MonthBudget => ({ month, planned: {}, carryOver: false });

export const patrimoineContext = (dataset: Dataset): PatrimoineContext => ({
  transactions: dataset.transactions,
  movements: dataset.savingsMovements,
  valuations: dataset.valuations,
});

export const BUDGET_GROUPS: CategoryGroup[] = ['revenu', 'fixe', 'epargne', 'plaisir'];

/** Groupes du budget à saisir : dans le commun, revenus et épargne se calculent dans le mois du commun. */
export const budgetGroupsFor = (kind: WorkspaceKind): CategoryGroup[] =>
  kind === 'commun'
    ? BUDGET_GROUPS.filter((group) => group !== 'revenu' && group !== 'epargne')
    : BUDGET_GROUPS;

export const referenceDate = (month: MonthKey, today: IsoDate): IsoDate => {
  if (monthKeyOf(today) === month) {
    return today;
  }
  if (month < monthKeyOf(today)) {
    return monthEnd(month);
  }
  return today;
};

export const linesFor = (dataset: Dataset, month: MonthKey): BudgetLine[] => {
  const budget = budgetOf(dataset, month) ?? emptyBudget(month);
  const previousBudget = budgetOf(dataset, addMonths(month, -1));
  return budgetLines({
    budget,
    previousBudget,
    categories: dataset.categories,
    transactions: dataset.transactions,
  });
};

export const plaisirBudgetFor = (dataset: Dataset, month: MonthKey): number => {
  const lines = linesFor(dataset, month);
  return plaisirAvailable(
    lines,
    plaisirBudgetOf(budgetOf(dataset, month), dataset.categories, dataset.settings.plaisirBudget),
  );
};

export const monthOverview = (dataset: Dataset, month: MonthKey, today: IsoDate) => {
  const budget = budgetOf(dataset, month);
  const lines = linesFor(dataset, month);
  const totals = monthTotals(dataset.transactions, dataset.categories, month);
  const date = referenceDate(month, today);
  const mainAccount =
    dataset.accounts.find((account) => account.id === dataset.settings.mainAccountId) ?? null;
  const balance = mainAccount ? accountBalanceAt(mainAccount, dataset.transactions, date) : 0;
  const projectedBalance = mainAccount
    ? accountBalanceAt(mainAccount, dataset.transactions, monthEnd(month), { includePlanned: true })
    : 0;
  const context = patrimoineContext(dataset);
  const patrimoine = patrimoineAt(dataset.accounts, context, date);
  const previousPatrimoine = patrimoineAt(dataset.accounts, context, monthEnd(addMonths(month, -1)));
  return {
    budget,
    lines,
    totals,
    date,
    mainAccount,
    balance,
    projectedBalance,
    patrimoine,
    previousPatrimoine,
  };
};

const MAX_SLICES = 5;

export type SpendingSlice = { id: string; name: string; value: number };

export const spendingSlices = (dataset: Dataset, month: MonthKey): SpendingSlice[] => {
  const actuals = categoryActuals(dataset.transactions, dataset.categories, month);
  const entries = dataset.categories
    .filter((category) => category.group === 'fixe' || category.group === 'plaisir')
    .map((category) => ({ id: category.id, name: category.name, value: actuals[category.id]?.actual ?? 0 }))
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value);
  const head = entries.slice(0, MAX_SLICES);
  const rest = entries.slice(MAX_SLICES).reduce((total, entry) => total + entry.value, 0);
  if (rest > 0) {
    head.push({ id: 'autres', name: 'Autres catégories', value: rest });
  }
  return head;
};

export type MonthOverview = ReturnType<typeof monthOverview>;

export type MonthPhase = 'en-cours' | 'termine' | 'a-venir';

export const monthPhase = (month: MonthKey, today: IsoDate): MonthPhase => {
  const current = monthKeyOf(today);
  if (month === current) {
    return 'en-cours';
  }
  return month < current ? 'termine' : 'a-venir';
};

/** Bilan du mois à la date d'achat, comme le Budget : la dépense appartient au mois où elle est faite. */
export type MonthReport = {
  phase: MonthPhase;
  revenus: Cents;
  /** Toutes les dépenses du mois, budgets annuels et non catégorisé compris. */
  depenses: Cents;
  result: Cents;
  /** Dépenses des catégories mensuelles (fixes et personnelles), comparables au budget mensuel. */
  monthlySpent: Cents;
  monthlyBudget: Cents;
  annualSpent: Cents;
  /** Versé vers l'épargne moins retiré. */
  netSaved: Cents;
};

/** Dépenses des catégories mensuelles face au budget mensuel ; budgets annuels à part. */
const budgetGap = (dataset: Dataset, month: MonthKey, totals: MonthTotals) => {
  const monthly = linesFor(dataset, month).filter(
    (line) => line.group === 'fixe' || line.group === 'plaisir',
  );
  const monthlySpent = monthly.reduce((total, line) => total + line.actual, 0);
  return {
    monthlySpent,
    monthlyBudget: monthly.reduce((total, line) => total + line.available, 0),
    annualSpent: totals.fixes + totals.plaisir - monthlySpent,
  };
};

export const monthReport = (dataset: Dataset, month: MonthKey, today: IsoDate): MonthReport => {
  const totals = monthTotals(dataset.transactions, dataset.categories, month);
  return {
    phase: monthPhase(month, today),
    revenus: totals.revenus,
    depenses: totals.depenses,
    result: totals.revenus - totals.depenses,
    ...budgetGap(dataset, month, totals),
    netSaved: netSavedInMonth(
      {
        transactions: dataset.transactions,
        categories: dataset.categories,
        accounts: dataset.accounts,
        movements: dataset.savingsMovements,
      },
      month,
    ),
  };
};

/**
 * Bilan d'un mois du commun : ce que l'enveloppe a laissé une fois l'épargne et les dépenses
 * payées, sans le report des mois précédents (gardé à part dans le reste cumulé).
 */
export type CommonMonthReport = {
  phase: MonthPhase;
  envelope: Cents;
  /** Autres entrées et retraits d'épargne versés au disponible. */
  otherInflows: Cents;
  saved: Cents;
  /** Épargne du mois moins les retraits. */
  netSaved: Cents;
  expenses: Cents;
  result: Cents;
  carriedOver: Cents;
  remaining: Cents;
  monthlySpent: Cents;
  monthlyBudget: Cents;
  annualSpent: Cents;
  /** Virements d'épargne du mois déjà faits. */
  transferred: boolean;
};

export const commonMonthReport = (dataset: Dataset, month: MonthKey, today: IsoDate): CommonMonthReport => {
  const summary = commonMonthSummary(dataset, month);
  const totals = monthTotals(dataset.transactions, dataset.categories, month);
  return {
    phase: monthPhase(month, today),
    envelope: summary.envelope,
    otherInflows: summary.inflows + summary.withdrawals,
    saved: summary.totalSaved,
    netSaved: summary.totalSaved - summary.withdrawals,
    expenses: summary.expenses,
    result: summary.balance - summary.carriedOver,
    carriedOver: summary.carriedOver,
    remaining: summary.balance,
    transferred: Boolean(commonMonthOf(dataset, month).savingsTransfer),
    ...budgetGap(dataset, month, totals),
  };
};

/** Ce que l'espace contient déjà : le tableau de bord n'affiche que ce qui a été saisi. */
export const dashboardContent = (dataset: Dataset) => {
  const groups = new Map(dataset.categories.map((category) => [category.id, category.group]));
  const expenses = dataset.transactions.filter((transaction) => transaction.type === 'depense');
  const savingsAccounts = activeSavingsAccounts(dataset.accounts);
  const hasAmount = (planned: Record<string, number>) => Object.values(planned).some((value) => value !== 0);
  return {
    isEmpty:
      dataset.transactions.length === 0 &&
      dataset.savingsMovements.length === 0 &&
      dataset.valuations.length === 0,
    hasOpeningBalance: dataset.accounts.some(
      (account) => account.id === dataset.settings.mainAccountId && account.openingBalance !== 0,
    ),
    hasIncome: dataset.transactions.some((transaction) => transaction.type === 'revenu'),
    hasFixedCharges: expenses.some((transaction) => groups.get(transaction.categoryId ?? '') === 'fixe'),
    hasPersonalSpending: expenses.some((transaction) => groups.get(transaction.categoryId ?? '') !== 'fixe'),
    hasSavingsAccounts: savingsAccounts.length > 0,
    hasJointAccount: savingsAccounts.some((account) => account.isJoint),
    hasBudget:
      dataset.budgets.some((budget) => hasAmount(budget.planned)) ||
      dataset.yearBudgets.some((budget) => hasAmount(budget.planned)),
  };
};

export type DashboardContent = ReturnType<typeof dashboardContent>;
