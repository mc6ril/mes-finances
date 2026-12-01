import { commonMonthReport } from '@/core/budget/overview';
import type { Dataset } from '@/core/shared/model';
import { createInitialDataset } from '@/core/shared/seed';
import { aCategory, aTransaction } from '../fixtures';

const base = createInitialDataset('2026-10-01', () => 'id');
const dataset: Dataset = {
  ...base,
  settings: {
    ...base.settings,
    kind: 'commun',
    household: {
      members: [
        { id: 'm1', name: 'Jean D.', salaryOnCommon: false },
        { id: 'm2', name: 'Marie D.', salaryOnCommon: false },
      ],
      contributionRate: 0.75,
      savingsPaidBy: 'commun',
    },
  },
  categories: [
    aCategory({ id: 'courses', group: 'fixe' }),
    aCategory({ id: 'impots', group: 'fixe', period: 'annuel' }),
  ],
  budgets: [{ month: '2026-11', planned: { courses: 160000 }, carryOver: false }],
  commonMonths: [
    { month: '2026-10', envelope: 100000, savingsRates: [{ accountId: 'livret', rate: 0.1 }] },
    { month: '2026-11', envelope: 200000, savingsRates: null },
  ],
  transactions: [
    aTransaction({ date: '2026-10-05', categoryId: 'courses', amount: -80000 }),
    aTransaction({ date: '2026-11-05', categoryId: 'courses', amount: -120000 }),
    aTransaction({ date: '2026-11-06', categoryId: 'impots', amount: -30000 }),
  ],
};

describe('bilan du mois du commun', () => {
  const report = commonMonthReport(dataset, '2026-11', '2026-12-01');

  it('donne le résultat du mois sans le report : enveloppe − épargne − dépenses', () => {
    expect(report).toMatchObject({
      phase: 'termine',
      envelope: 200000,
      saved: 20000,
      expenses: 150000,
      result: 30000,
    });
  });

  it('garde le reste cumulé avec le report du mois précédent', () => {
    expect(report).toMatchObject({ carriedOver: 10000, remaining: 40000, transferred: false });
  });

  it('compare les dépenses mensuelles au budget, budgets annuels à part', () => {
    expect(report).toMatchObject({ monthlySpent: 120000, monthlyBudget: 160000, annualSpent: 30000 });
  });
});
