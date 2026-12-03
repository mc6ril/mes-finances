import { StickyNote } from 'lucide-react';
import { useState } from 'react';
import { monthLabel } from '@/core/shared/format';
import type { MonthKey } from '@/core/shared/model';
import { useFinanceUseCases } from '@/hooks/useFinance';
import { useReport } from '@/hooks/useReport';
import { useSavedNote } from '@/hooks/useSavedNote';
import Button from '@/ui/components/atoms/Button';
import Dot from '@/ui/components/atoms/Dot';
import { Textarea } from '@/ui/components/atoms/form/Textarea';
import { cx } from '@/ui/design-system/cx';

type NoteButtonProps = { month: MonthKey; onClick: () => void };

/** Icône discrète de l'en-tête : ambrée avec une pastille quand le mois a une note. */
export const MonthNoteButton = ({ month, onClick }: NoteButtonProps) => {
  const hasNote = useSavedNote(month) !== '';
  return (
    <Button
      variant="ghost"
      icon={StickyNote}
      onClick={onClick}
      label={
        hasNote ? `Modifier la note de ${monthLabel(month)}` : `Ajouter une note pour ${monthLabel(month)}`
      }
      className={cx(
        'relative w-10 px-0',
        hasNote ? 'text-warning hover:bg-warning-soft hover:text-warning' : 'text-ink-faint',
      )}
    >
      {hasNote && <Dot className="absolute right-2 top-2 size-1.5 bg-warning-bright" />}
    </Button>
  );
};

type MonthNoteProps = { month: MonthKey; editing: boolean; onEditingChange: (editing: boolean) => void };

/** Note du mois : rien quand elle est vide, une ligne discrète sinon, un éditeur à la demande. */
const MonthNote = ({ month, editing, onEditingChange }: MonthNoteProps) => {
  const finance = useFinanceUseCases();
  const report = useReport();
  const saved = useSavedNote(month);
  const [draft, setDraft] = useState(saved);

  const open = () => {
    setDraft(saved);
    onEditingChange(true);
  };

  const save = async () => {
    const message = draft.trim() ? 'Note enregistrée' : saved ? 'Note supprimée' : null;
    if (await report(finance.setMonthNote(month, draft), message)) {
      onEditingChange(false);
    }
  };

  if (editing) {
    return (
      <div className="rounded-xl border border-warning-line bg-warning-soft-faint p-3">
        <Textarea
          value={draft}
          onChange={setDraft}
          rows={3}
          autoFocus
          label={`Note de ${monthLabel(month)}`}
          placeholder="Prime exceptionnelle, assurance payée en avance, remboursement attendu…"
        />
        <div className="mt-2 flex justify-end gap-2">
          <Button size="sm" onClick={() => onEditingChange(false)}>
            Annuler
          </Button>
          <Button size="sm" variant="primary" onClick={() => void save()}>
            Enregistrer
          </Button>
        </div>
      </div>
    );
  }

  if (!saved) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={open}
      title="Modifier la note"
      className="group -mt-2 flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-ink-secondary transition-colors hover:bg-warning-soft-hover"
    >
      <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-bright" aria-hidden />
      <span className="line-clamp-2 whitespace-pre-wrap">{saved}</span>
    </button>
  );
};

export default MonthNote;
