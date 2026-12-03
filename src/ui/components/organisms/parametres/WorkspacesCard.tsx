import { Check, LogOut, Pencil, Plus, Trash2, UserMinus, UserPlus, Users } from 'lucide-react';
import { useRef, useState } from 'react';
import { canDelete, canInvite, type Workspace, workspaceRenameCommit } from '@/core/espaces/workspaces';
import type { WorkspaceKind } from '@/core/shared/model';
import { useFinanceState, useFinanceStore } from '@/hooks/useFinance';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useReport } from '@/hooks/useReport';
import { useSharingUseCases } from '@/hooks/useSharing';
import Badge from '@/ui/components/atoms/Badge';
import Button from '@/ui/components/atoms/Button';
import { Input } from '@/ui/components/atoms/form/Input';
import { Select } from '@/ui/components/atoms/form/Select';
import Text from '@/ui/components/atoms/Text';
import ActionList, { type ActionItem } from '@/ui/components/molecules/ActionList';
import Card from '@/ui/components/molecules/cards/Card';
import { ConfirmDialog } from '@/ui/components/molecules/overlays/ConfirmDialog';
import InviteModal from '@/ui/components/organisms/modals/InviteModal';

type SharingAction = { kind: 'invite' | 'revoke' | 'leave'; workspace: Workspace };

type WorkspaceRowProps = {
  workspace: Workspace;
  isActive: boolean;
  onDelete: (workspace: Workspace) => void;
  onSharing: (action: SharingAction) => void;
};

const sharingLabel = (workspace: Workspace): string => {
  if (workspace.role === 'guest') {
    return 'Commun · invité';
  }
  return workspace.shared ? 'Commun · partagé' : 'Commun';
};

const WorkspaceRow = ({ workspace, isActive, onDelete, onSharing }: WorkspaceRowProps) => {
  const store = useFinanceStore();
  const report = useReport();
  const isMobile = useIsMobile();
  const [draft, setDraft] = useState<string | null>(null);
  // Échap referme le champ ; s'il perd le focus dans la foulée, saveName() lirait encore la saisie.
  // Ce drapeau lui dit de l'ignorer.
  const cancelled = useRef(false);

  const saveName = async () => {
    if (draft === null) {
      return;
    }
    const next = workspaceRenameCommit(workspace.name, draft, { cancelled: cancelled.current });
    cancelled.current = false;
    if (
      next.kind === 'close' ||
      (await report(store.renameWorkspace(workspace.id, next.name), 'Espace renommé'))
    ) {
      setDraft(null);
    }
  };

  const onKey = (key: string) => {
    if (key === 'Enter') {
      void saveName();
    }
    if (key === 'Escape') {
      cancelled.current = true;
      setDraft(null);
    }
  };

  const startRename = () => {
    cancelled.current = false;
    setDraft(workspace.name);
  };
  // Mêmes actions sur ordinateur (icônes) et sur téléphone (lignes nommées).
  const actions: ActionItem[] = [
    { label: 'Renommer', icon: Pencil, onClick: startRename },
    ...(canInvite(workspace) && !workspace.shared
      ? [
          {
            label: 'Inviter une personne',
            icon: UserPlus,
            onClick: () => onSharing({ kind: 'invite', workspace }),
          },
        ]
      : []),
    ...(canInvite(workspace) && workspace.shared
      ? [
          {
            label: 'Retirer l’accès',
            icon: UserMinus,
            onClick: () => onSharing({ kind: 'revoke', workspace }),
          },
        ]
      : []),
    ...(workspace.role === 'guest'
      ? [{ label: 'Quitter l’espace', icon: LogOut, onClick: () => onSharing({ kind: 'leave', workspace }) }]
      : []),
    ...(canDelete(workspace)
      ? [{ label: 'Supprimer l’espace', icon: Trash2, onClick: () => onDelete(workspace), danger: true }]
      : []),
  ];
  const open = !isActive && draft === null && (
    <Button size="sm" onClick={() => void report(store.switchWorkspace(workspace.id))}>
      Ouvrir
    </Button>
  );

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-line px-4 py-3 @max-lg:rounded-none @max-lg:border-0 @max-lg:px-0">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          {draft === null ? (
            <div className="flex flex-wrap items-center gap-2">
              <Text variant="strong">{workspace.name}</Text>
              {isActive && <Badge tone="info">Affiché</Badge>}
              {workspace.kind === 'commun' && (
                <Badge tone="neutral">
                  <Users className="mr-1 inline h-3 w-3" aria-hidden />
                  {sharingLabel(workspace)}
                </Badge>
              )}
            </div>
          ) : (
            <Input
              value={draft}
              onChange={setDraft}
              onBlur={() => void saveName()}
              onKeyDown={onKey}
              label="Nom de l’espace"
              autoFocus
              className="h-9 max-w-xs"
            />
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {open}
          {draft !== null && (
            <Button
              size="sm"
              variant="ghost"
              icon={Check}
              label="Enregistrer le nom"
              onClick={() => void saveName()}
            />
          )}
          {!isMobile &&
            draft === null &&
            actions.map((action) => (
              <Button
                key={action.label}
                size="sm"
                variant="ghost"
                icon={action.icon}
                label={`${action.label} · ${workspace.name}`}
                onClick={action.onClick}
              />
            ))}
        </div>
      </div>
      {isMobile && draft === null && <ActionList items={actions} />}
    </li>
  );
};

const WorkspacesCard = () => {
  const { workspaces, workspace: active } = useFinanceState();
  const store = useFinanceStore();
  const report = useReport();
  const [newName, setNewName] = useState('');
  const [newKind, setNewKind] = useState<WorkspaceKind>('perso');
  const [toDelete, setToDelete] = useState<Workspace | null>(null);
  const [sharingAction, setSharingAction] = useState<SharingAction | null>(null);
  const sharing = useSharingUseCases();

  const create = async () => {
    if (await report(store.createWorkspace(newName, newKind), 'Espace créé')) {
      setNewName('');
      setNewKind('perso');
    }
  };

  return (
    <Card
      title="Espaces de suivi"
      subtitle="Chaque espace est indépendant : comptes, catégories, budgets et réglages propres. Un espace commun peut être partagé avec une seule personne, sur invitation."
    >
      {/* Sur téléphone, de simples traits séparent les espaces : pas d'encadré dans la carte. */}
      <ul className="flex flex-col gap-2 @max-lg:gap-0 @max-lg:divide-y @max-lg:divide-line">
        {workspaces.map((workspace) => (
          <WorkspaceRow
            key={workspace.id}
            workspace={workspace}
            isActive={workspace.id === active.id}
            onDelete={setToDelete}
            onSharing={setSharingAction}
          />
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-2 @max-lg:border-t @max-lg:border-line @max-lg:pt-4">
        <div className="w-full @lg:w-64">
          <Input
            value={newName}
            onChange={setNewName}
            placeholder="Nom du nouvel espace (ex. Commun)"
            label="Nom du nouvel espace"
          />
        </div>
        <div className="w-full @lg:w-44">
          <Select
            value={newKind}
            onChange={(kind) => setNewKind(kind as WorkspaceKind)}
            label="Type du nouvel espace"
            options={[
              { value: 'perso', label: 'Compte perso' },
              { value: 'commun', label: 'Compte commun' },
            ]}
          />
        </div>
        <Button
          icon={Plus}
          onClick={() => void create()}
          disabled={!newName.trim()}
          className="@max-lg:w-full"
        >
          Créer
        </Button>
      </div>
      {sharingAction?.kind === 'invite' && (
        <InviteModal workspace={sharingAction.workspace} onClose={() => setSharingAction(null)} />
      )}
      {sharingAction?.kind === 'revoke' && (
        <ConfirmDialog
          title={`Retirer l’accès à « ${sharingAction.workspace.name} » ?`}
          message="La personne invitée ne verra plus cet espace. Ses données restent dans l’espace, qui reste le tien. Tu pourras l’inviter de nouveau avec un nouveau lien."
          confirmLabel="Retirer l’accès"
          onCancel={() => setSharingAction(null)}
          onConfirm={() => {
            void report(sharing.revoke(sharingAction.workspace), 'Accès retiré');
            setSharingAction(null);
          }}
        />
      )}
      {sharingAction?.kind === 'leave' && (
        <ConfirmDialog
          title={`Quitter « ${sharingAction.workspace.name} » ?`}
          message="Tu ne verras plus cet espace commun ; il reste à son propriétaire. Pour y revenir, il faudra une nouvelle invitation."
          confirmLabel="Quitter"
          onCancel={() => setSharingAction(null)}
          onConfirm={() => {
            void report(sharing.leave(sharingAction.workspace), 'Espace quitté');
            setSharingAction(null);
          }}
        />
      )}
      {toDelete && (
        <ConfirmDialog
          title={`Supprimer l’espace « ${toDelete.name} » ?`}
          message="Toutes ses données (comptes, opérations, budgets…) seront effacées, pour toi comme pour la personne invitée. Tes autres espaces ne sont pas touchés. Exporte d’abord une sauvegarde si tu veux pouvoir le retrouver."
          confirmLabel="Supprimer"
          onCancel={() => setToDelete(null)}
          onConfirm={() => {
            void report(store.deleteWorkspace(toDelete.id), 'Espace supprimé');
            setToDelete(null);
          }}
        />
      )}
    </Card>
  );
};

export default WorkspacesCard;
