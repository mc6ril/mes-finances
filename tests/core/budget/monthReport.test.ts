import { savedInMonth } from '@/core/budget/annual';
import { monthPhase, monthReport } from '@/core/budget/overview';
import type { Dataset } from '@/core/shared/model';
import { createInitialDataset } from '@/core/shared/seed';
import { aCategory, aMovement, anAccount, aTransaction } from '../fixtures';

describe('épargne du mois', () => {
  it('ajoute aux virements d’épargne les versements saisis dans le mois', () => {
    const movements = [
      aMovement({ date: '2026-03-05', amount: 10000 }),
      aMovement({ date: '2026-04-05', amount: 99999 }),
      aMovement({ date: '2026-03-08', kind: 'retrait', amount: 5000 }),
    ];
    expect(savedInMonth(20000, movements, [], '2026-03')).toBe(30000);
  });

  it('ne compte pas deux fois un versement déjà présent comme virement', () => {
    const transfer = aTransaction({
      date: '2026-03-05',
      type: 'virement',
      amount: -10000,
      counterpartAccountId: 'av',
    });
    const movement = aMovement({ date: '2026-03-05', amount: 10000 });
    expect(savedInMonth(10000, [movement], [transfer], '2026-03')).toBe(10000);
  });
});

describe('phase du mois', () => {
  it('distingue le mois en cours, terminé et à venir', () => {
    expect(monthPhase('2026-11', '2026-11-15')).toBe('en-cours');
    expect(monthPhase('2026-10', '2026-11-15')).toBe('termine');
    expect(monthPhase('2026-12', '2026-11-15')).toBe('a-venir');
  });
});

describe('bilan du mois du tableau de bord', () => {
  const base = createInitialDataset('2026-11-01', () => 'id');
  const dataset: Dataset = {
    ...base,
    accounts: [anAccount(), anAccount({ id: 'livret', name: 'Livret', kind: 'livret', group: 'securise' })],
    categories: [
      aCategory({ id: 'salaire', group: 'revenu' }),
      aCategory({ id: 'loyer', group: 'fixe' }),
      aCategory({ id: 'restaurants', group: 'plaisir' }),
      aCategory({ id: 'impots', group: 'fixe', period: 'annuel' }),
      aCategory({ id: 'livret-cat', group: 'epargne' }),
    ],
    budgets: [{ month: '2026-11', planned: { loyer: 50000, restaurants: 20000 }, carryOver: false }],
    savingsMovements: [],
    transactions: [
      aTransaction({ date: '2026-11-01', type: 'revenu', categoryId: 'salaire', amount: 200000 }),
      aTransaction({ date: '2026-11-02', categoryId: 'loyer', amount: -50000 }),
      aTransaction({ date: '2026-11-03', categoryId: 'restaurants', amount: -25000 }),
      aTransaction({ date: '2026-11-04', categoryId: 'impots', amount: -30000 }),
      // Achat d'octobre débité en novembre : appartient à octobre.
      aTransaction({ date: '2026-10-28', debitDate: '2026-11-30', categoryId: 'restaurants', amount: -9000 }),
      // Opération prévue : hors du réel.
      aTransaction({ date: '2026-11-20', status: 'prevu', categoryId: 'restaurants', amount: -7000 }),
      aTransaction({
        date: '2026-11-05',
        type: 'virement',
        categoryId: 'livret-cat',
        counterpartAccountId: 'livret',
        amount: -10000,
      }),
      // Retrait du livret sans catégorie.
      aTransaction({
        date: '2026-11-16',
        type: 'virement',
        categoryId: null,
        counterpartAccountId: 'livret',
        amount: 60000,
      }),
    ],
  };

  const report = monthReport(dataset, '2026-11', '2026-12-01');

  it('donne le résultat du mois à la date d’achat : revenus moins dépenses', () => {
    expect(report).toMatchObject({ phase: 'termine', revenus: 200000, depenses: 105000, result: 95000 });
  });

  it('compare les dépenses mensuelles au budget mensuel, budgets annuels à part', () => {
    expect(report).toMatchObject({ monthlySpent: 75000, monthlyBudget: 70000, annualSpent: 30000 });
  });

  it('compte l’épargne nette des retraits', () => {
    expect(report.netSaved).toBe(-50000);
  });

  it('compte aussi un retrait saisi sur le compte d’épargne', () => {
    const fromLivret = aTransaction({
      date: '2026-11-20',
      type: 'virement',
      categoryId: null,
      accountId: 'livret',
      counterpartAccountId: 'courant',
      amount: -20000,
    });
    const withFromLivret = { ...dataset, transactions: [...dataset.transactions, fromLivret] };
    expect(monthReport(withFromLivret, '2026-11', '2026-12-01').netSaved).toBe(-70000);
  });
});
