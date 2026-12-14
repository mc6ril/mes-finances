import { periodReturn, returnPeriod, totalReturn } from '@/core/patrimoine/returns';
import { aMovement, anAccount, aValuation } from '../fixtures';

const livret = anAccount({
  id: 'ldds',
  name: 'LDDS',
  kind: 'livret',
  group: 'securise',
  openingBalance: 1000000,
  openingDate: '2025-01-01',
});
const pea = anAccount({
  id: 'pea',
  name: 'PEA',
  kind: 'bourse',
  group: 'investissement',
  openingBalance: 500000,
  openingDate: '2025-01-01',
});
const empty = { transactions: [], movements: [], valuations: [] };
const YEAR = { from: '2025-12-31', to: '2026-12-31' };

describe('periodReturn', () => {
  it('rapporte les intérêts du livret à son capital', () => {
    const movements = [aMovement({ accountId: 'ldds', kind: 'interets', amount: 30000, date: '2026-12-31' })];
    expect(periodReturn(livret, { ...empty, movements }, YEAR.from, YEAR.to)).toMatchObject({
      startValue: 1000000,
      endValue: 1030000,
      netDeposits: 0,
      interests: 30000,
      fees: 0,
      gain: 30000,
      marketGain: 0,
      averageCapital: 1000000,
      rate: 0.03,
      annualFeeRate: 0,
    });
  });

  it('ne compte un versement que pour le temps où il est resté placé', () => {
    const movements = [
      aMovement({ accountId: 'ldds', kind: 'versement', amount: 730000, date: '2026-07-02' }),
      aMovement({ accountId: 'ldds', kind: 'interets', amount: 30000, date: '2026-12-31' }),
    ];
    const result = periodReturn(livret, { ...empty, movements }, YEAR.from, YEAR.to);
    expect(result).toMatchObject({ netDeposits: 730000, gain: 30000, averageCapital: 1364000 });
    expect(result.rate).toBeCloseTo(30000 / 1364000);
  });

  it('sépare plus-value et frais d’un placement valorisé', () => {
    const context = {
      ...empty,
      movements: [aMovement({ accountId: 'pea', kind: 'frais', amount: 1000, date: '2026-06-30' })],
      valuations: [
        aValuation({ accountId: 'pea', date: '2025-12-31', value: 550000 }),
        aValuation({ accountId: 'pea', date: '2026-12-31', value: 600000 }),
      ],
    };
    const result = periodReturn(pea, context, YEAR.from, YEAR.to);
    expect(result).toMatchObject({
      startValue: 550000,
      endValue: 600000,
      gain: 50000,
      fees: 1000,
      marketGain: 51000,
    });
    expect(result.rate).toBeCloseTo(50000 / 550000);
    expect(result.annualFeeRate).toBeCloseTo(1000 / 550000);
  });

  it('compte le solde d’ouverture d’un compte ouvert pendant la période comme un versement', () => {
    const opened = anAccount({ ...livret, openingDate: '2026-04-01', openingBalance: 200000 });
    const movements = [aMovement({ accountId: 'ldds', kind: 'interets', amount: 2000, date: '2026-12-31' })];
    const result = periodReturn(opened, { ...empty, movements }, YEAR.from, YEAR.to);
    expect(result).toMatchObject({ startValue: 0, netDeposits: 200000, gain: 2000, averageCapital: 150137 });
  });

  it('ramène les frais d’une période courte à un taux annuel', () => {
    const movements = [aMovement({ accountId: 'ldds', kind: 'frais', amount: 500, date: '2026-11-15' })];
    const result = periodReturn(livret, { ...empty, movements }, '2026-09-30', '2026-12-31');
    expect(result.annualFeeRate).toBeCloseTo((500 / 1000000) * (365 / 92));
  });

  it('ne donne pas de taux sans durée ni capital', () => {
    expect(periodReturn(livret, empty, YEAR.to, YEAR.to)).toMatchObject({ rate: null, annualFeeRate: null });
    const late = anAccount({ ...livret, openingDate: '2027-01-01' });
    expect(periodReturn(late, empty, YEAR.from, YEAR.to)).toMatchObject({ rate: null, annualFeeRate: null });
  });
});

describe('totalReturn', () => {
  it('additionne les placements et rapporte le gain au capital moyen total', () => {
    const movements = [aMovement({ accountId: 'ldds', kind: 'interets', amount: 30000, date: '2026-12-31' })];
    const valuations = [
      aValuation({ accountId: 'pea', date: '2025-12-31', value: 500000 }),
      aValuation({ accountId: 'pea', date: '2026-12-31', value: 450000 }),
    ];
    const context = { ...empty, movements, valuations };
    const lines = [livret, pea].map((account) => periodReturn(account, context, YEAR.from, YEAR.to));
    const total = totalReturn(lines, YEAR.from, YEAR.to);
    expect(total).toMatchObject({
      gain: -20000,
      interests: 30000,
      marketGain: -50000,
      averageCapital: 1500000,
    });
    expect(total.rate).toBeCloseTo(-20000 / 1500000);
  });
});

describe('returnPeriod', () => {
  it('part du premier point de la courbe, comme l’évolution sur la période', () => {
    expect(returnPeriod(['2025-12', '2026-01'], '2026-01-20')).toEqual({
      from: '2025-12-31',
      to: '2026-01-20',
    });
  });

  it('ne part jamais après la date de la situation', () => {
    expect(returnPeriod(['2026-01'], '2026-01-20')).toEqual({ from: '2026-01-20', to: '2026-01-20' });
  });

  it('n’a pas de période sans mois suivi', () => {
    expect(returnPeriod([], '2026-01-20')).toBeNull();
  });
});
