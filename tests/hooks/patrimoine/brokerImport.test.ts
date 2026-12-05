import type { BrokerPlan } from '@/core/patrimoine/brokerImport';
import { brokerImportRequest } from '@/hooks/patrimoine/brokerImport';
import { aMovement, anAccount } from '../../core/fixtures';

const account = anAccount({ id: 'tr', name: 'Trade Republic', group: 'investissement' });
const manual = aMovement({ id: 'm-frais', accountId: 'tr', kind: 'frais', amount: 400, date: '2026-12-01' });

const plan: BrokerPlan = {
  rows: [
    {
      draft: { externalId: 't-1', date: '2026-12-01', kind: 'frais', amount: 100, comment: 'Frais et taxes' },
      status: 'nouveau',
    },
    {
      draft: {
        externalId: 't-2',
        date: '2026-06-15',
        kind: 'versement',
        amount: 10000,
        comment: 'Virement reçu',
      },
      status: 'deja-saisi',
    },
  ],
  manual: [manual],
  openingAdjustment: { openingDate: '2026-06-15', openingBalance: 0 },
  totals: { deposits: 0, withdrawals: 0, income: 0, fees: 100 },
};

const choices = { replaceManual: true, adjustOpening: true, value: '', valueDate: '2026-12-03' };

describe('demande d’import Trade Republic', () => {
  it('importe les seules lignes nouvelles, avec leur identifiant chez le courtier', () => {
    const request = brokerImportRequest(plan, account, choices);
    expect(request.ok && request.value.movements).toEqual([
      {
        accountId: 'tr',
        date: '2026-12-01',
        kind: 'frais',
        amount: 100,
        comment: 'Frais et taxes',
        externalId: 't-1',
      },
    ]);
  });

  it('remplace les saisies manuelles et ajuste l’ouverture si demandé', () => {
    const request = brokerImportRequest(plan, account, choices);
    expect(request.ok && request.value.replaced).toEqual([manual]);
    expect(request.ok && request.value.openingPatch).toEqual({
      openingDate: '2026-06-15',
      openingBalance: 0,
    });
    const kept = brokerImportRequest(plan, account, {
      ...choices,
      replaceManual: false,
      adjustOpening: false,
    });
    expect(kept.ok && kept.value.replaced).toEqual([]);
    expect(kept.ok && kept.value.openingPatch).toBeNull();
  });

  it('ajoute une valorisation quand la valeur actuelle est saisie', () => {
    const request = brokerImportRequest(plan, account, { ...choices, value: '712,00' });
    expect(request.ok && request.value.valuation).toEqual({
      accountId: 'tr',
      date: '2026-12-03',
      value: 71200,
    });
    expect(
      brokerImportRequest(plan, account, choices).ok && brokerImportRequest(plan, account, choices),
    ).toMatchObject({
      value: { valuation: null },
    });
  });

  it('refuse une valeur actuelle illisible', () => {
    expect(brokerImportRequest(plan, account, { ...choices, value: 'abc' }).ok).toBe(false);
  });
});
