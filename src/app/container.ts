import { createFirebaseAuthGateway } from '@/adapters/auth/firebaseAuth';
import { type AppUpdate, registerAppUpdate } from '@/adapters/browser/appUpdate';
import { type AppInstallInterface, createBrowserAppInstall } from '@/adapters/browser/BrowserAppInstall';
import { WebCryptoBackupCipher } from '@/adapters/crypto/WebCryptoBackupCipher';
import { BrowserFileSaver } from '@/adapters/files/BrowserFileSaver';
import { BrowserTextFileReader } from '@/adapters/files/BrowserTextFileReader';
import { firebaseApp } from '@/adapters/firebase/firebaseApp';
import { closeBrowserFirestore, openBrowserFirestore } from '@/adapters/firestore/browserFirestore';
import { FirestoreBackend } from '@/adapters/firestore/FirestoreBackend';
import { watchBrowserNetwork } from '@/adapters/firestore/sync/browserNetwork';
import { randomId } from '@/adapters/ids/randomIdGenerator';
import { randomToken } from '@/adapters/ids/randomToken';
import { PapaCsvParser } from '@/adapters/parsing/PapaCsvParser';
import { clearBrowserData } from '@/adapters/storage/localData';
import { browserPendingInvitation } from '@/adapters/storage/pendingInvitation';
import { PreferencesStore } from '@/core/preferences/PreferencesStore';
import { AuthSession } from '@/core/store/AuthSession';
import { FinanceStore } from '@/core/store/FinanceStore';
import type { SyncGatewayInterface, UserDataBackendInterface } from '@/core/sync/interface';
import { type AuthUseCases, createAuthUseCases } from '@/core/usecases/auth';
import { createFileUseCases, type FileUseCases } from '@/core/usecases/files';
import { createFinanceUseCases, type FinanceUseCases } from '@/core/usecases/finance';
import { createSharingUseCases, type SharingUseCases } from '@/core/usecases/sharing';

export type Container = {
  store: FinanceStore;
  preferences: PreferencesStore;
  files: FileUseCases;
  finance: FinanceUseCases;
  session: AuthSession;
  auth: AuthUseCases;
  sharing: SharingUseCases;
  sync: SyncGatewayInterface;
  backend: UserDataBackendInterface;
  appUpdate: AppUpdate;
  appInstall: AppInstallInterface;
};

const browserStorage = () => window.localStorage;

export const createContainer = (): Container => {
  const app = firebaseApp(import.meta.env);
  const session = new AuthSession(app ? createFirebaseAuthGateway(app) : null);
  const backend = new FirestoreBackend({
    openFirestore: () => {
      if (!app) {
        throw new Error('Configuration Firebase absente');
      }
      return openBrowserFirestore(app);
    },
    closeFirestore: closeBrowserFirestore,
    clearLocalData: () => clearBrowserData(),
    storage: browserStorage(),
  });
  watchBrowserNetwork(backend.sync);
  const auth = createAuthUseCases({ gateway: session, sync: backend.sync, accountData: backend.accountData });
  const store = new FinanceStore(backend.repository, backend.registry, randomId);
  const preferences = new PreferencesStore(backend.preferences);
  const files = createFileUseCases({
    reader: new BrowserTextFileReader(),
    csv: new PapaCsvParser(),
    saver: new BrowserFileSaver(),
    workspaces: store,
    backups: backend.backups,
    cipher: new WebCryptoBackupCipher(),
  });
  const finance = createFinanceUseCases({ gateway: store, newId: randomId, now: () => new Date() });
  const sharing = createSharingUseCases({
    sharing: backend.sharing,
    pending: browserPendingInvitation(window.localStorage),
    newToken: randomToken,
    now: () => new Date(),
  });
  const appUpdate = registerAppUpdate({
    // Build seulement : en développement, le service worker garderait d'anciens fichiers.
    serviceWorkers: import.meta.env.PROD && 'serviceWorker' in navigator ? navigator.serviceWorker : null,
    page: document,
    reload: () => window.location.reload(),
  });
  return {
    store,
    preferences,
    files,
    finance,
    session,
    auth,
    sharing,
    sync: backend.sync,
    backend,
    appUpdate,
    appInstall: createBrowserAppInstall(),
  };
};
