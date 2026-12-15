import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import type { Firestore } from 'firebase/firestore';
import { FirestoreUserPreferences } from '@/adapters/firestore/preferences/FirestoreUserPreferences';
import { FirestoreBackupHistory } from '@/adapters/firestore/sauvegarde/FirestoreBackupHistory';
import { SyncMonitor } from '@/adapters/firestore/sync/SyncMonitor';

let env: RulesTestEnvironment;

const firestoreOf = (uid: string) =>
  env.authenticatedContext(uid, { email_verified: true }).firestore() as unknown as Firestore;

const preferencesOf = (uid: string, monitor = new SyncMonitor()) =>
  new FirestoreUserPreferences(firestoreOf(uid), uid, monitor);

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-finances-preferences',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
});

describe('préférences de l’utilisateur sur Firestore', () => {
  it('suit le système au départ', async () => {
    expect(await preferencesOf('a').load()).toEqual({ ok: true, value: { theme: 'system' } });
  });

  it('retrouve son thème depuis un autre appareil, sans toucher à celui des autres ni au suivi des sauvegardes', async () => {
    const monitor = new SyncMonitor();
    const backups = new FirestoreBackupHistory(firestoreOf('a'), 'a', monitor);
    expect(backups.save({ lastFullBackupAt: '2026-11-14T10:00:00.000Z' }).ok).toBe(true);
    expect(preferencesOf('a', monitor).save({ theme: 'dark' })).toEqual({ ok: true, value: undefined });
    expect(await monitor.flush(10000)).toEqual({ ok: true, value: undefined });
    expect(await preferencesOf('a').load()).toEqual({ ok: true, value: { theme: 'dark' } });
    expect(await preferencesOf('b').load()).toEqual({ ok: true, value: { theme: 'system' } });
    expect(await new FirestoreBackupHistory(firestoreOf('a'), 'a', new SyncMonitor()).load()).toMatchObject({
      ok: true,
      value: { lastFullBackupAt: '2026-11-14T10:00:00.000Z' },
    });
  });
});
