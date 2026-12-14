import { isSavingsAccount } from '../comptes/accounts';
import { isCounted, isInternalMove } from '../comptes/balances';
import { isMirrored } from '../comptes/mirror';
import { monthKeyOf, monthsOfYear, parseMonthKey, yearOf } from '../shared/dates';
import type {
  Account,
  Category,
  CategoryGroup,
  Cents,
  IsoDate,
  MonthKey,
  SavingsMovement,
  Transaction,
} from '../shared/model';
import { categoryActuals, inMonth, type MonthTotals, monthTotals, savingsCategoryFor } from './budget';

export type MonthSummary = { month: MonthKey; totals: MonthTotals; hasData: boolean };

export type PivotRow = {
  categoryId: string;
  name: string;
  group: CategoryGroup;
  months: Cents[];
  total: Cents;
};

export type YearSummary = {
  year: number;
  months: MonthSummary[];
  totals: {
    revenus: Cents;
    depenses: Cents;
    fixes: Cents;
    plaisir: Cents;
    plaisirMensuel: Cents;
    epargne: Cents;
  };
  monthsWithData: number;
  averageMonthlySpending: Cents;
  topCategories: { categoryId: string; name: string; group: CategoryGroup; total: Cents }[];
  pivot: PivotRow[];
  plaisirBudgetRespected: { respected: number; measured: number };
};

type YearSummaryInput = {
  transactions: Transaction[];
  categories: Category[];
  year: number;
  plaisirBudgetByMonth: (month: MonthKey) => Cents;
  today?: IsoDate;
  movements?: SavingsMovement[];
  /** Pour reconnaître les virements sans catégorie vers un compte d'épargne ou un placement. */
  accounts?: Account[];
};

const GROUP_ORDER: CategoryGroup[] = ['revenu', 'fixe', 'epargne', 'plaisir'];

const hasCountedTransactions = (transactions: Transaction[], month: MonthKey): boolean =>
  inMonth(transactions, month).some(isCounted);

const buildPivot = (transactions: Transaction[], categories: Category[], months: MonthKey[]): PivotRow[] => {
  const perMonth = months.map((month) => categoryActuals(transactions, categories, month));
  return [...categories]
    .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group))
    .map((category) => {
      const values = perMonth.map((actuals) => actuals[category.id]?.actual ?? 0);
      return {
        categoryId: category.id,
        name: category.name,
        group: category.group,
        months: values,
        total: values.reduce((total, value) => total + value, 0),
      };
    })
    .filter((row) => row.months.some((value) => value !== 0));
};

const savingsAccountIds = (accounts: Account[]): Set<string> =>
  new Set(accounts.filter(isSavingsAccount).map((account) => account.id));

/**
 * Virements sans catégorie d'épargne d'un compte courant vers un compte d'épargne ou un placement
 * (ceux catégorisés sont déjà comptés par leur catégorie), regroupés par compte de destination.
 */
const uncategorizedSavings = (
  transactions: Transaction[],
  categories: Category[],
  accounts: Account[],
  month: MonthKey,
): Map<string, Cents> => {
  const targets = savingsAccountIds(accounts);
  const savingsCategories = new Set(
    categories.filter((category) => category.group === 'epargne').map((category) => category.id),
  );
  const result = new Map<string, Cents>();
  inMonth(transactions, month)
    .filter(
      (transaction) =>
        isCounted(transaction) &&
        isInternalMove(transaction) &&
        transaction.counterpartAccountId !== null &&
        targets.has(transaction.counterpartAccountId) &&
        !targets.has(transaction.accountId) &&
        !savingsCategories.has(transaction.categoryId ?? ''),
    )
    .forEach((transaction) => {
      const target = transaction.counterpartAccountId!;
      result.set(target, (result.get(target) ?? 0) - transaction.amount);
    });
  return result;
};

const sumOf = (values: Map<string, Cents>): Cents =>
  [...values.values()].reduce((total, value) => total + value, 0);

const depositsByAccount = (
  movements: SavingsMovement[],
  transactions: Transaction[],
  month: MonthKey,
): Map<string, Cents> =>
  movements
    .filter((movement) => movement.kind === 'versement' && monthKeyOf(movement.date) === month)
    .filter((movement) => !isMirrored(movement, transactions))
    .reduce(
      (result, movement) =>
        result.set(movement.accountId, (result.get(movement.accountId) ?? 0) + movement.amount),
      new Map<string, Cents>(),
    );

export const depositsInMonth = (
  movements: SavingsMovement[],
  transactions: Transaction[],
  month: MonthKey,
): Cents => sumOf(depositsByAccount(movements, transactions, month));

const mergeByAccount = (first: Map<string, Cents>, second: Map<string, Cents>): Map<string, Cents> => {
  const result = new Map(first);
  second.forEach((value, accountId) => result.set(accountId, (result.get(accountId) ?? 0) + value));
  return result;
};

/**
 * Épargne nette d'un mois : virements et versements vers l'épargne,
 * moins les retraits ramenés sur un compte courant, de quelque côté qu'ils soient saisis.
 */
/**
 * Virements sans catégorie saisis sur un compte d'épargne vers un compte courant : un retrait
 * (montant négatif) réduit l'épargne, un apport l'augmente. Le côté courant ne les voit pas.
 */
const savingsSideTransfers = (transactions: Transaction[], accounts: Account[], month: MonthKey): Cents => {
  const savings = savingsAccountIds(accounts);
  return inMonth(transactions, month)
    .filter(
      (transaction) =>
        isCounted(transaction) &&
        isInternalMove(transaction) &&
        !transaction.categoryId &&
        savings.has(transaction.accountId) &&
        transaction.counterpartAccountId !== null &&
        !savings.has(transaction.counterpartAccountId),
    )
    .reduce((total, transaction) => total + transaction.amount, 0);
};

export const netSavedInMonth = (
  input: {
    transactions: Transaction[];
    categories: Category[];
    accounts: Account[];
    movements: SavingsMovement[];
  },
  month: MonthKey,
): Cents => {
  const { transactions, categories, accounts, movements } = input;
  const categorized = monthTotals(transactions, categories, month).epargne;
  return (
    savedInMonth(categorized, movements, transactions, month) +
    sumOf(uncategorizedSavings(transactions, categories, accounts, month)) +
    savingsSideTransfers(transactions, accounts, month)
  );
};

/**
 * Épargne d'un mois : virements vers les catégories d'épargne, plus les versements saisis
 * directement dans Épargne et patrimoine (sans double comptage d'un versement déjà viré).
 */
export const savedInMonth = (
  fromTransactions: Cents,
  movements: SavingsMovement[],
  transactions: Transaction[],
  month: MonthKey,
): Cents => fromTransactions + depositsInMonth(movements, transactions, month);

export const yearSummary = ({
  transactions,
  categories,
  year,
  plaisirBudgetByMonth,
  today,
  movements = [],
  accounts = [],
}: YearSummaryInput): YearSummary => {
  const monthKeys = monthsOfYear(year);
  const transfers = monthKeys.map((month) => uncategorizedSavings(transactions, categories, accounts, month));
  const months = monthKeys.map((month, index) => {
    const totals = monthTotals(transactions, categories, month);
    const transferred = sumOf(transfers[index]!);
    return {
      month,
      totals: {
        ...totals,
        epargne: savedInMonth(totals.epargne, movements, transactions, month) + transferred,
      },
      hasData: hasCountedTransactions(transactions, month),
    };
  });
  const filled = months.filter((entry) => entry.hasData);
  const totals = months.reduce(
    (sum, entry) => ({
      revenus: sum.revenus + entry.totals.revenus,
      depenses: sum.depenses + entry.totals.depenses,
      fixes: sum.fixes + entry.totals.fixes,
      plaisir: sum.plaisir + entry.totals.plaisir,
      plaisirMensuel: sum.plaisirMensuel + entry.totals.plaisirMensuel,
      epargne: sum.epargne + entry.totals.epargne,
    }),
    { revenus: 0, depenses: 0, fixes: 0, plaisir: 0, plaisirMensuel: 0, epargne: 0 },
  );
  const comparable = completedMonths(filled, today);
  const pivot = withAccountRows(
    buildPivot(transactions, categories, monthKeys),
    transferRows(
      accounts,
      monthKeys.map((month, index) =>
        mergeByAccount(transfers[index] ?? new Map(), depositsByAccount(movements, transactions, month)),
      ),
    ),
    accounts,
    categories,
  ).sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));
  const respected = filled.filter(
    (entry) => entry.totals.plaisirMensuel <= plaisirBudgetByMonth(entry.month),
  ).length;
  return {
    year,
    months,
    totals,
    monthsWithData: filled.length,
    averageMonthlySpending: averageOf(sumSpending(comparable), comparable.length),
    topCategories: pivot
      .filter((row) => row.group === 'fixe' || row.group === 'plaisir')
      .filter((row) => row.total > 0)
      .sort((a, b) => b.total - a.total)
      .map(({ categoryId, name, group, total }) => ({ categoryId, name, group, total })),
    pivot,
    plaisirBudgetRespected: { respected, measured: filled.length },
  };
};

const transferRows = (
  accounts: Account[],
  transfers: Map<string, Cents>[],
): (PivotRow & { accountId: string })[] =>
  accounts
    .filter((account) => transfers.some((month) => month.has(account.id)))
    .map((account) => {
      const values = transfers.map((month) => month.get(account.id) ?? 0);
      return {
        accountId: account.id,
        categoryId: `account:${account.id}`,
        name: account.name,
        group: 'epargne' as const,
        months: values,
        total: values.reduce((total, value) => total + value, 0),
      };
    });

const withAccountRows = (
  pivot: PivotRow[],
  accountRows: (PivotRow & { accountId: string })[],
  accounts: Account[],
  categories: Category[],
): PivotRow[] => {
  const accountName = (id: string) => accounts.find((account) => account.id === id)?.name;
  const rows = [...pivot];
  accountRows.forEach(({ accountId, ...row }) => {
    const category = categories.find(
      (entry) => entry.id === savingsCategoryFor(accountId, accountName, categories),
    );
    const index = rows.findIndex((existing) => existing.categoryId === category?.id);
    const target = rows[index];
    if (!category) {
      rows.push(row);
      return;
    }
    if (!target) {
      rows.push({ ...row, categoryId: category.id, name: category.name });
      return;
    }
    rows[index] = {
      ...target,
      months: target.months.map((value, month) => value + (row.months[month] ?? 0)),
      total: target.total + row.total,
    };
  });
  return rows;
};

const completedMonths = (filled: MonthSummary[], today: IsoDate | undefined): MonthSummary[] => {
  if (!today) {
    return filled;
  }
  const completed = filled.filter((entry) => entry.month < monthKeyOf(today));
  if (completed.length === 0) {
    return filled;
  }
  return completed;
};

const sumSpending = (months: MonthSummary[]): Cents =>
  months.reduce((total, entry) => total + entry.totals.depenses, 0);

const averageOf = (total: Cents, count: number): Cents => {
  if (count === 0) {
    return 0;
  }
  return Math.round(total / count);
};

const LAST_MONTH_INDEX = 11;

/** Index (0 = janvier) du mois à montrer dans le tableau annuel : décembre pour une année passée. */
export const visibleMonthIndex = (year: number, today: IsoDate): number => {
  if (year < yearOf(today)) {
    return LAST_MONTH_INDEX;
  }
  return parseMonthKey(monthKeyOf(today)).month - 1;
};

export type MonthlyChartPoint = {
  month: MonthKey;
  revenus: Cents;
  depenses: Cents;
  epargne: Cents;
  plaisir: Cents;
  /** Budget des dépenses personnelles du mois ; null pour un mois sans données (pas de point tracé). */
  budget: Cents | null;
};

/** Points mensuels des graphiques du bilan (dépenses personnelles hors budgets annuels). */
export const monthlyChartData = (
  months: MonthSummary[],
  budgetOf: (month: MonthKey) => Cents,
): MonthlyChartPoint[] =>
  months.map((entry) => ({
    month: entry.month,
    revenus: entry.totals.revenus,
    depenses: entry.totals.depenses,
    epargne: entry.totals.epargne,
    plaisir: entry.totals.plaisirMensuel,
    budget: entry.hasData ? budgetOf(entry.month) : null,
  }));

/** Part (en %) d'une catégorie rapportée à la première du classement ; jamais de division par zéro. */
export const categoryShare = (total: Cents, topTotal: Cents | undefined): number =>
  (total / Math.max(1, topTotal ?? 1)) * 100;

const PIVOT_GROUPS: CategoryGroup[] = ['revenu', 'fixe', 'epargne', 'plaisir'];

export type PivotSection = { group: CategoryGroup; rows: PivotRow[] };

/** Lignes du tableau annuel regroupées (revenu, fixe, épargne, plaisir), sans groupe vide. */
export const pivotByGroup = (pivot: PivotRow[]): PivotSection[] =>
  PIVOT_GROUPS.map((group) => ({ group, rows: pivot.filter((row) => row.group === group) })).filter(
    (section) => section.rows.length > 0,
  );
