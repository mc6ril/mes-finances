import {
  accountHasHistory,
  activeSavingsAccounts,
  groupOfKind,
  isSavingsAccount,
  newAccountDraft,
  validateSavingsAccount,
  withKind,
} from '@/core/comptes/accounts';
import { aMovement, anAccount, aTransaction, aValuation } from '../fixtures';

describe('comptes', () => {
  it('déduit le groupe du type de compte', () => {
    expect(groupOfKind('courant')).toBe('courant');
    expect(groupOfKind('livret')).toBe('securise');
    expect(groupOfKind('assurance-vie')).toBe('investissement');
    expect(groupOfKind('bourse')).toBe('investissement');
    expect(groupOfKind('commun-immo')).toBe('securise');
  });

  it('distingue les comptes d’épargne du compte courant', () => {
    expect(isSavingsAccount({ group: 'courant' })).toBe(false);
    expect(isSavingsAccount({ group: 'securise' })).toBe(true);
    expect(isSavingsAccount({ group: 'investissement' })).toBe(true);
  });

  it('change le type, le groupe et le caractère commun ensemble', () => {
    const changed = withKind(anAccount({ kind: 'livret', group: 'securise' }), 'commun-immo');
    expect(changed).toMatchObject({ kind: 'commun-immo', group: 'securise', isJoint: true });
    expect(withKind(changed, 'bourse')).toMatchObject({ group: 'investissement', isJoint: false });
  });

  it('prépare un nouveau compte actif', () => {
    expect(
      newAccountDraft({ name: 'PEA', kind: 'bourse', openingBalance: 1000, openingDate: '2026-11-01' }),
    ).toMatchObject({ name: 'PEA', group: 'investissement', isJoint: false, archived: false });
  });
});

describe('comptes d’épargne suivis', () => {
  it('garde l’épargne et les placements non archivés, communs compris', () => {
    const accounts = [
      anAccount({ id: 'courant' }),
      anAccount({ id: 'livret', kind: 'livret', group: 'securise' }),
      anAccount({ id: 'pea', kind: 'bourse', group: 'investissement' }),
      anAccount({ id: 'immo', kind: 'commun-immo', group: 'securise', isJoint: true }),
      anAccount({ id: 'ancien', kind: 'livret', group: 'securise', archived: true }),
    ];
    expect(activeSavingsAccounts(accounts).map((account) => account.id)).toEqual(['livret', 'pea', 'immo']);
  });
});

describe('saisie d’un compte d’épargne', () => {
  it('nettoie le nom et lit le solde et la date de départ', () => {
    expect(validateSavingsAccount({ name: '  Livret A ', balance: '1 500,50', date: '01/02/2026' })).toEqual({
      name: 'Livret A',
      openingBalance: 150050,
      openingDate: '2026-02-01',
    });
  });

  it('prend un solde vide pour 0', () => {
    expect(validateSavingsAccount({ name: 'PEL', balance: '  ', date: '2026-02-01' })?.openingBalance).toBe(
      0,
    );
  });

  it('refuse un nom vide, une date invalide ou un solde négatif ou illisible', () => {
    const valid = { name: 'PEL', balance: '10', date: '2026-02-01' };
    expect(validateSavingsAccount({ ...valid, name: '  ' })).toBeNull();
    expect(validateSavingsAccount({ ...valid, date: 'demain' })).toBeNull();
    expect(validateSavingsAccount({ ...valid, balance: '-10' })).toBeNull();
    expect(validateSavingsAccount({ ...valid, balance: 'dix' })).toBeNull();
  });
});

describe('historique d’un compte', () => {
  const pea = anAccount({ id: 'pea', name: 'PEA', kind: 'bourse', group: 'investissement' });
  const empty = { transactions: [], savingsMovements: [], valuations: [], commonMonths: [] };

  it('n’en voit aucun pour un compte vierge', () => {
    expect(accountHasHistory(pea, empty)).toBe(false);
  });

  it('compte un solde de départ, déjà inclus dans le patrimoine', () => {
    expect(accountHasHistory({ ...pea, openingBalance: 2000 }, empty)).toBe(true);
  });

  it('compte une opération sur le compte ou un virement vers lui', () => {
    expect(accountHasHistory(pea, { ...empty, transactions: [aTransaction({ accountId: 'pea' })] })).toBe(
      true,
    );
    expect(
      accountHasHistory(pea, { ...empty, transactions: [aTransaction({ counterpartAccountId: 'pea' })] }),
    ).toBe(true);
  });

  it('compte un mouvement d’épargne ou une valorisation', () => {
    expect(accountHasHistory(pea, { ...empty, savingsMovements: [aMovement({ accountId: 'pea' })] })).toBe(
      true,
    );
    expect(accountHasHistory(pea, { ...empty, valuations: [aValuation({ accountId: 'pea' })] })).toBe(true);
  });

  it('compte une ligne d’épargne d’un mois du commun', () => {
    const month = { month: '2026-11', envelope: null, savingsRates: [{ accountId: 'pea', rate: 0.1 }] };
    expect(accountHasHistory(pea, { ...empty, commonMonths: [month] })).toBe(true);
  });

  it('ignore ce qui concerne les autres comptes', () => {
    const others = {
      transactions: [aTransaction({ accountId: 'courant' })],
      savingsMovements: [aMovement({ accountId: 'av' })],
      valuations: [aValuation({ accountId: 'av' })],
      commonMonths: [{ month: '2026-11', envelope: null, savingsRates: null }],
    };
    expect(accountHasHistory(pea, others)).toBe(false);
  });
});
