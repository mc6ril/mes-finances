import { gapLabel } from '@/ui/labels/budget/budgetLine';

describe('gapLabel', () => {
  it('parle de reste pour une dépense ou une épargne : ce qu’il reste à dépenser ou à verser', () => {
    expect(gapLabel('fixe')).toBe('reste');
    expect(gapLabel('plaisir')).toBe('reste');
    expect(gapLabel('epargne')).toBe('reste');
  });

  it('parle d’écart pour un revenu : un revenu au-delà du prévu n’est pas un reste', () => {
    expect(gapLabel('revenu')).toBe('écart');
  });
});
