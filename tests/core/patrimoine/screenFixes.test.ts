import { monthsSinceTracking } from '@/core/patrimoine/patrimoine';
import { anAccount } from '../fixtures';

describe('monthsSinceTracking', () => {
  it('écarte les mois antérieurs à l’ouverture du premier compte', () => {
    const accounts = [anAccount({ id: 'livret', openingDate: '2026-09-15' })];
    expect(monthsSinceTracking(accounts, ['2026-08', '2026-09', '2026-10'])).toEqual(['2026-09', '2026-10']);
  });

  it('ne recommence pas le suivi quand un compte s’ouvre en cours de route', () => {
    const accounts = [
      anAccount({ id: 'livret', openingDate: '2026-01-01' }),
      anAccount({ id: 'pea', openingDate: '2026-11-01' }),
    ];
    expect(monthsSinceTracking(accounts, ['2026-08', '2026-09', '2026-10', '2026-11'])).toEqual([
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
    ]);
  });

  it('garde tous les mois quand aucun compte n’est suivi', () => {
    expect(monthsSinceTracking([], ['2026-10', '2026-11'])).toEqual(['2026-10', '2026-11']);
  });
});
