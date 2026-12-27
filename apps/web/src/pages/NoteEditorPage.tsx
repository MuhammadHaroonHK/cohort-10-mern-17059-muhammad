import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FileWarning } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { getNote } from '../features/notes/api/notes-api';
import { NoteEditorForm } from '../features/notes/components/NoteEditorForm';
import type { NoteDto } from '../features/notes/types';
import { getNoteErrorMessage } from '../features/notes/utils/note-errors';

type EditorLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; note: NoteDto | null };

export function NoteEditorPage() {
  const { noteId } = useParams<{ noteId: string }>();
  const [loadState, setLoadState] = useState<EditorLoadState>(() =>
    noteId === undefined ? { status: 'ready', note: null } : { status: 'loading' },
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (noteId === undefined) {
      setLoadState({ status: 'ready', note: null });
      return;
    }

    const controller = new AbortController();
    setLoadState({ status: 'loading' });

    void getNote(noteId, controller.signal)
      .then(({ note }) => {
        if (!controller.signal.aborted) {
          setLoadState({ status: 'ready', note });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setLoadState({
          status: 'error',
          message: getNoteErrorMessage(
            error,
            'Unable to load this note. Please try again.',
          ),
        });
      });

    return () => {
      controller.abort();
    };
  }, [noteId, attempt]);

  if (loadState.status === 'ready') {
    return (
      <AppShell hideHeader showMobileNav={false} contentClassName="app-content--editor">
        <NoteEditorForm
          key={loadState.note?.id ?? 'new'}
          note={loadState.note ?? undefined}
        />
      </AppShell>
    );
  }

  return (
    <AppShell title="Edit note" showMobileNav={false}>
      {loadState.status === 'loading' && (
        <div role="status" className="note-state note-state--compact">
          <span className="app-spinner note-state__spinner" aria-hidden="true" />
          <p className="note-state__text">Loading note…</p>
        </div>
      )}

      {loadState.status === 'error' && (
        <section className="note-state note-state--compact">
          <div role="alert" className="note-state__content">
            <FileWarning aria-hidden="true" className="note-state__icon" />
            <h2 className="note-state__title">Note could not load</h2>
            <p className="note-state__text">{loadState.message}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAttempt((current) => current + 1);
            }}
            className="app-btn app-btn--primary note-state__action"
          >
            Try again
          </button>
          <Link to="/notes" className="editor-back note-state__back">
            Back to notes
          </Link>
        </section>
      )}
    </AppShell>
  );
}
