import { createInitialDataset } from '@/core/shared/seed';
import { datasetChanges } from '@/core/store/datasetChanges';
import { aTransaction } from '../fixtures';

const base = () => ({
  ...createInitialDataset('2026-11-01', () => 'seed'),
  transactions: [aTransaction({ id: 'a', label: 'Courses' }), aTransaction({ id: 'b', label: 'Loyer' })],
});

describe('changements entre deux états d’un espace', () => {
  it('ne retient rien quand rien ne change', () => {
    const dataset = base();
    expect(datasetChanges(dataset, structuredClone(dataset))).toEqual({});
  });

  it('retient seulement les éléments ajoutés, modifiés ou retirés', () => {
    const before = base();
    const after = {
      ...before,
      transactions: [
        { ...before.transactions[0]!, label: 'Courses du mois' },
        aTransaction({ id: 'c', label: 'Essence' }),
      ],
    };
    expect(datasetChanges(before, after)).toEqual({
      transactions: {
        put: [expect.objectContaining({ id: 'a' }), expect.objectContaining({ id: 'c' })],
        remove: ['b'],
      },
    });
  });
});
