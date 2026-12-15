import { monthAvailable } from '@/core/budget/available';
import type { Dataset, Transaction } from '@/core/shared/model';
import { createInitialDataset } from '@/core/shared/seed';
import { aCategory, anAccount, aTransaction } from '../fixtures';

const base = createInitialDataset('2026-11-01', () => 'id');

const november = (transactions: Transaction[] = []): Dataset => ({
  ...base,
  accounts: [anAccount()],
  categories: [
    aCategory({ id: 'salaire', group: 'revenu' }),
    aCategory({ id: 'loyer', group: 'fixe' }),
    aCategory({ id: 'internet', group: 'fixe' }),
    aCategory({ id: 'restaurants', group: 'plaisir' }),
    aCategory({ id: 'courses', group: 'plaisir' }),
    aCategory({ id: 'voyages', group: 'plaisir', period: 'annuel' }),
    aCategory({ id: 'livret', group: 'epargne' }),
  ],
  budgets: [
    {
      month: '2026-11',
      planned: {
        salaire: 200000,
        loyer: 50000,
        internet: 3000,
        restaurants: 20000,
        courses: 30000,
        livret: 10000,
      },
      carryOver: false,
    },
  ],
  yearBudgets: [{ year: '2026', planned: { voyages: 120000 } }],
  transactions: [
    aTransaction({ date: '2026-11-01', type: 'revenu', categoryId: 'salaire', amount: 200000 }),
    aTransaction({ date: '2026-11-02', categoryId: 'loyer', amount: -50000 }),
    aTransaction({ date: '2026-11-03', categoryId: 'restaurants', amount: -8000 }),
    aTransaction({ date: '2026-11-10', categoryId: 'courses', amount: -6000 }),
    aTransaction({ date: '2026-11-12', categoryId: null, amount: -1000 }),
    aTransaction({ date: '2026-11-08', categoryId: 'voyages', amount: -5000 }),
    aTransaction({ date: '2026-11-20', status: 'prevu', categoryId: 'restaurants', amount: -7000 }),
    ...transactions,
  ],
});

describe('disponible du mois', () => {
  it('part des revenus prévus et retire épargne prévue, provision annuelle, fixes à venir et déjà dépensé', () => {
    expect(monthAvailable(november(), '2026-11', '2026-11-15')).toMatchObject({
      hasPlan: true,
      plannedIncome: 200000,
      plannedSavings: 10000,
      provision: 60000,
      fixedToCome: 3000,
      spent: 65000,
      available: 62000,
    });
  });

  it('retire tout le dépassement d’une dépense fixe', () => {
    const overrun = november([aTransaction({ date: '2026-11-02', categoryId: 'loyer', amount: -5000 })]);
    expect(monthAvailable(overrun, '2026-11', '2026-11-15')).toMatchObject({
      fixedToCome: 3000,
      spent: 70000,
      available: 57000,
    });
  });

  it('répartit le disponible sur les jours qui restent, aujourd’hui compris, pendant le mois en cours', () => {
    expect(monthAvailable(november(), '2026-11', '2026-11-15')).toMatchObject({
      phase: 'en-cours',
      daysLeft: 16,
      perDay: 3875,
    });
  });

  it('ne donne ni montant par jour ni rythme hors du mois en cours', () => {
    expect(monthAvailable(november(), '2026-11', '2026-12-03')).toMatchObject({
      phase: 'termine',
      perDay: null,
      pace: null,
    });
    expect(monthAvailable(november(), '2026-11', '2026-10-20')).toMatchObject({
      phase: 'a-venir',
      perDay: null,
      pace: null,
    });
  });

  it('ne donne pas de montant par jour une fois le disponible épuisé', () => {
    const spent = november([aTransaction({ date: '2026-11-14', categoryId: 'courses', amount: -70000 })]);
    expect(monthAvailable(spent, '2026-11', '2026-11-15')).toMatchObject({ available: -8000, perDay: null });
  });

  it('compare les dépenses courantes, hors fixes, au rythme régulier de leur enveloppe', () => {
    expect(monthAvailable(november(), '2026-11', '2026-11-15').pace).toMatchObject({
      spent: 15000,
      envelope: 77000,
      expected: 38500,
      ahead: 23500,
    });
  });

  it('trace les dépenses courantes cumulées jusqu’à aujourd’hui, et le rythme sur tout le mois', () => {
    const points = monthAvailable(november(), '2026-11', '2026-11-15').pace?.points ?? [];
    expect(points).toHaveLength(30);
    expect(points[2]).toEqual({ day: 3, spent: 8000, pace: 7700 });
    expect(points[11]).toEqual({ day: 12, spent: 15000, pace: 30800 });
    expect(points[14]).toEqual({ day: 15, spent: 15000, pace: 38500 });
    expect(points[15]).toEqual({ day: 16, spent: null, pace: 41067 });
    expect(points[29]).toEqual({ day: 30, spent: null, pace: 77000 });
  });

  it('n’a pas de plan sans revenus prévus', () => {
    const noIncome: Dataset = { ...november(), budgets: [] };
    expect(monthAvailable(noIncome, '2026-11', '2026-11-15').hasPlan).toBe(false);
  });
});
