import { yearSummary } from '@/core/budget/annual';
import { aCategory, aMovement, anAccount, aTransaction, plaisirCategories } from '../fixtures';

const salary = (month: string) =>
  aTransaction({ date: `${month}-28`, amount: 250000, type: 'revenu', categoryId: 'salaire' });
const rent = (month: string) => aTransaction({ date: `${month}-02`, amount: -60000, categoryId: 'loyer' });
const resto = (month: string, cents: number) =>
  aTransaction({ date: `${month}-12`, amount: -cents, categoryId: 'restaurants' });
const av = (month: string) =>
  aTransaction({
    date: `${month}-05`,
    amount: -10000,
    type: 'investissement',
    categoryId: 'av',
    counterpartAccountId: 'av',
  });

const transactions = [
  salary('2026-01'),
  rent('2026-01'),
  resto('2026-01', 8000),
  av('2026-01'),
  salary('2026-02'),
  rent('2026-02'),
  resto('2026-02', 2000),
  av('2026-02'),
  salary('2026-03'),
  rent('2026-03'),
  resto('2026-03', 15000),
  av('2026-03'),
];

describe('yearSummary', () => {
  const summary = yearSummary({
    transactions,
    categories: plaisirCategories,
    year: 2026,
    plaisirBudgetByMonth: () => 10000,
  });

  it('totalise revenus, dépenses, charges fixes, plaisir et épargne', () => {
    expect(summary.totals).toEqual({
      revenus: 750000,
      depenses: 205000,
      fixes: 180000,
      plaisir: 25000,
      plaisirMensuel: 25000,
      epargne: 30000,
    });
  });

  it('calcule la moyenne mensuelle sur les seuls mois renseignés', () => {
    expect(summary.monthsWithData).toBe(3);
    expect(summary.averageMonthlySpending).toBe(68333);
  });

  it('classe les catégories de dépenses', () => {
    expect(summary.topCategories.map((entry) => entry.categoryId)).toEqual(['loyer', 'restaurants']);
  });

  it('construit le tableau catégories × mois', () => {
    const row = summary.pivot.find((entry) => entry.categoryId === 'restaurants');
    expect(row?.months.slice(0, 4)).toEqual([8000, 2000, 15000, 0]);
    expect(row?.total).toBe(25000);
  });

  it('mesure le respect du budget plaisir mois par mois', () => {
    expect(summary.plaisirBudgetRespected).toEqual({ respected: 2, measured: 3 });
  });
});

describe('yearSummary avec un mois en cours', () => {
  const withCurrent = [...transactions, resto('2026-04', 500)];
  const summary = yearSummary({
    transactions: withCurrent,
    categories: plaisirCategories,
    year: 2026,
    plaisirBudgetByMonth: () => 10000,
    today: '2026-04-05',
  });

  it('exclut le mois en cours de la moyenne', () => {
    expect(summary.averageMonthlySpending).toBe(68333);
  });

  it('garde le mois en cours dans les totaux', () => {
    expect(summary.totals.plaisir).toBe(25500);
    expect(summary.monthsWithData).toBe(4);
  });
});

describe('yearSummary : virements d’épargne sans catégorie', () => {
  const accounts = [
    anAccount({ id: 'courant' }),
    anAccount({ id: 'livret', name: 'Épargne commune', kind: 'livret', group: 'securise' }),
    anAccount({ id: 'bspce', name: 'BSPCE', kind: 'autre', group: 'investissement' }),
  ];
  const summary = yearSummary({
    transactions: [
      salary('2026-06'),
      aTransaction({
        date: '2026-06-30',
        amount: -42000,
        type: 'virement',
        categoryId: null,
        counterpartAccountId: 'livret',
      }),
      aTransaction({
        date: '2026-06-30',
        amount: -1173500,
        type: 'investissement',
        categoryId: null,
        counterpartAccountId: 'bspce',
      }),
      av('2026-06'),
    ],
    categories: plaisirCategories,
    year: 2026,
    plaisirBudgetByMonth: () => 0,
    accounts,
  });

  it('les compte dans l’épargne du mois, sans doubler ceux déjà catégorisés', () => {
    expect(summary.months[5]?.totals.epargne).toBe(42000 + 1173500 + 10000);
  });

  it('les détaille par compte de destination dans le tableau annuel', () => {
    const rows = summary.pivot.filter((row) => row.group === 'epargne');
    expect(rows.map((row) => [row.name, row.total])).toEqual([
      ['Assurance-vie', 10000],
      ['Épargne commune', 42000],
      ['BSPCE', 1173500],
    ]);
  });
});

describe('yearSummary : versements saisis sur un compte d’épargne', () => {
  const accounts = [
    anAccount({ id: 'courant' }),
    anAccount({ id: 'courtier', name: 'Courtier', kind: 'bourse', group: 'investissement' }),
  ];
  const summary = yearSummary({
    transactions: [
      salary('2026-07'),
      aTransaction({
        date: '2026-07-10',
        amount: -5000,
        type: 'investissement',
        categoryId: null,
        counterpartAccountId: 'courtier',
      }),
    ],
    movements: [aMovement({ accountId: 'courtier', kind: 'versement', amount: 10000, date: '2026-06-15' })],
    categories: plaisirCategories,
    year: 2026,
    plaisirBudgetByMonth: () => 0,
    accounts,
  });

  it('les montre sur la ligne du compte, avec ses virements', () => {
    const row = summary.pivot.find((entry) => entry.categoryId === 'account:courtier');
    expect(row?.months.slice(5, 7)).toEqual([10000, 5000]);
  });

  it('donne au tableau le même total d’épargne que la synthèse', () => {
    const rows = summary.pivot.filter((entry) => entry.group === 'epargne');
    expect(rows.reduce((total, entry) => total + entry.total, 0)).toBe(summary.totals.epargne);
  });
});

describe('yearSummary : compte d’épargne suivi par une catégorie du même nom', () => {
  const summary = yearSummary({
    transactions: [
      aTransaction({
        date: '2026-09-05',
        amount: -3000,
        type: 'investissement',
        categoryId: 'cat-courtier',
        counterpartAccountId: 'courtier',
      }),
    ],
    movements: [aMovement({ accountId: 'courtier', kind: 'versement', amount: 10000, date: '2026-06-15' })],
    categories: [...plaisirCategories, aCategory({ id: 'cat-courtier', name: 'Courtier', group: 'epargne' })],
    year: 2026,
    plaisirBudgetByMonth: () => 0,
    accounts: [
      anAccount({ id: 'courant' }),
      anAccount({ id: 'courtier', name: 'Courtier', kind: 'bourse', group: 'investissement' }),
    ],
  });

  it('regroupe le compte et sa catégorie sur une seule ligne', () => {
    const rows = summary.pivot.filter((row) => row.name === 'Courtier');
    expect(rows.map((row) => [row.categoryId, row.months[5], row.months[8], row.total])).toEqual([
      ['cat-courtier', 10000, 3000, 13000],
    ]);
  });
});
