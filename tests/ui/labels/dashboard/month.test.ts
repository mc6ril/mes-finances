import { balanceLabel, budgetGapLabel, dashboardDescription, resultLabel } from '@/ui/labels/dashboard/month';

describe('libellés du mois du tableau de bord', () => {
  it('dit si le mois est en cours, terminé ou à venir', () => {
    expect(dashboardDescription('2026-12', 'en-cours')).toBe('Ton mois de décembre 2026, en cours.');
    expect(dashboardDescription('2026-11', 'termine')).toBe('Ton mois de novembre 2026, terminé.');
    expect(dashboardDescription('2027-01', 'a-venir')).toBe('Ton mois de janvier 2027, à venir.');
    expect(dashboardDescription('2026-11', 'termine', true)).toBe(
      'Votre mois de novembre 2026, terminé · compte commun.',
    );
  });

  it('nomme le résultat selon que le mois est fini ou non', () => {
    expect(resultLabel('en-cours')).toBe('Résultat à date');
    expect(resultLabel('termine')).toBe('Résultat du mois');
  });

  it('parle de reste tant que le mois court, d’écart une fois fini', () => {
    expect(budgetGapLabel('en-cours', 1000)).toBe('Reste à dépenser');
    expect(budgetGapLabel('en-cours', -1000)).toBe('Budget dépassé de');
    expect(budgetGapLabel('termine', 1000)).toBe('Sous le budget de');
    expect(budgetGapLabel('termine', -1000)).toBe('Budget dépassé de');
  });

  it('date le solde d’un mois terminé au dernier jour', () => {
    expect(balanceLabel('en-cours', '2026-12')).toBe('Solde du compte courant');
    expect(balanceLabel('termine', '2026-11')).toBe('Solde au 30/11/2026');
    expect(balanceLabel('en-cours', '2026-12', true)).toBe('Solde du compte commun');
  });
});
