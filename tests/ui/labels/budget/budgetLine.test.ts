import { gapLabel } from '@/ui/labels/budget/budgetLine';

describe('gapLabel', () => {
  it('parle de reste pour une dépense : ce qu’il reste à dépenser', () => {
    expect(gapLabel('fixe')).toBe('reste');
    expect(gapLabel('plaisir')).toBe('reste');
  });

  it('parle de ce qu’il reste à verser pour une épargne', () => {
    expect(gapLabel('epargne')).toBe('à verser');
  });

  it('parle d’écart pour un revenu : un revenu au-delà du prévu n’est pas un reste', () => {
    expect(gapLabel('revenu')).toBe('écart');
  });
});
