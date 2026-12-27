import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NotebookPen, SearchX, Unplug } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '../components/AppShell';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { deleteNote, listNotes, updateNote } from '../features/notes/api/notes-api';
import { NoteCard, type NoteCardAction } from '../features/notes/components/NoteCard';
import { NoteFilters } from '../features/notes/components/NoteFilters';
import { NoteViewDialog } from '../features/notes/components/NoteViewDialog';
import { NotesTransferControls } from '../features/notes/components/NotesTransferControls';
import type { NoteDto } from '../features/notes/types';
import { getNoteErrorMessage } from '../features/notes/utils/note-errors';
import {
  buildNoteListQuery,
  hasActiveNoteFilters,
  matchesNotePropertyFilters,
  sortNotesByRecentActivity,
  type ArchiveFilter,
  type PinnedFilter,
} from '../features/notes/utils/note-filters';
import { useTags } from '../features/tags/hooks/use-tags';

type NotesLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; notes: NoteDto[] };

export function NotesDashboardPage() {
  const tags = useTags();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loadState, setLoadState] = useState<NotesLoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [pinned, setPinned] = useState<PinnedFilter>('any');
  const [pendingDelete, setPendingDelete] = useState<NoteDto | null>(null);
  const [viewingNote, setViewingNote] = useState<NoteDto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [busyActions, setBusyActions] = useState<Record<string, NoteCardAction>>({});

  const showParam = searchParams.get('show');
  const archive: ArchiveFilter =
    showParam === 'archived' ? 'archived' : showParam === 'all' ? 'all' : 'active';
  const tagId = searchParams.get('tag') ?? '';

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearchTerm(searchInput.trim());
    }, 300);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [searchInput]);

  const query = useMemo(
    () =>
      buildNoteListQuery({
        search: searchTerm,
        tagId,
        pinned,
        archive,
      }),
    [archive, pinned, searchTerm, tagId],
  );

  const queryRef = useRef(query);
  queryRef.current = query;

  const hasActiveFilters = hasActiveNoteFilters({
    search: searchInput,
    tagId,
    pinned,
    archive,
  });

  useEffect(() => {
    const controller = new AbortController();
    setLoadState({ status: 'loading' });

    void listNotes(query, controller.signal)
      .then(({ notes }) => {
        if (!controller.signal.aborted) {
          setLoadState({ status: 'ready', notes });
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
            'Unable to load your notes. Please try again.',
          ),
        });
      });

    return () => {
      controller.abort();
    };
  }, [attempt, query]);

  function updateParam(key: 'show' | 'tag', value: string | null): void {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);

        if (value === null || value.length === 0) {
          next.delete(key);
        } else {
          next.set(key, value);
        }

        return next;
      },
      { replace: true },
    );
  }

  function handleArchiveChange(value: ArchiveFilter): void {
    updateParam('show', value === 'active' ? null : value);
  }

  function handleTagChange(value: string): void {
    updateParam('tag', value.length > 0 ? value : null);
  }

  function handleClearFilters(): void {
    setSearchInput('');
    setSearchTerm('');
    setPinned('any');
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('show');
        next.delete('tag');
        return next;
      },
      { replace: true },
    );
  }

  function applyUpdatedNote(updated: NoteDto): void {
    setLoadState((current) => {
      if (current.status !== 'ready') {
        return current;
      }

      if (!matchesNotePropertyFilters(updated, queryRef.current)) {
        return {
          status: 'ready',
          notes: current.notes.filter((note) => note.id !== updated.id),
        };
      }

      return {
        status: 'ready',
        notes: sortNotesByRecentActivity(
          current.notes.map((note) => (note.id === updated.id ? updated : note)),
        ),
      };
    });
  }

  async function handleTogglePin(note: NoteDto): Promise<void> {
    if (busyActions[note.id] !== undefined) {
      return;
    }

    setBusyActions((current) => ({ ...current, [note.id]: 'pin' }));

    try {
      const { note: updated } = await updateNote(note.id, {
        isPinned: !note.isPinned,
      });
      applyUpdatedNote(updated);
      toast.success(updated.isPinned ? 'Note pinned.' : 'Note unpinned.');
    } catch (error) {
      toast.error(
        getNoteErrorMessage(error, 'Unable to update the note. Please try again.'),
      );
    } finally {
      setBusyActions((current) => {
        const next = { ...current };
        delete next[note.id];
        return next;
      });
    }
  }

  async function handleToggleArchive(note: NoteDto): Promise<void> {
    if (busyActions[note.id] !== undefined) {
      return;
    }

    setBusyActions((current) => ({ ...current, [note.id]: 'archive' }));

    try {
      const { note: updated } = await updateNote(note.id, {
        isArchived: !note.isArchived,
      });
      applyUpdatedNote(updated);
      toast.success(updated.isArchived ? 'Note archived.' : 'Note restored.');
    } catch (error) {
      toast.error(
        getNoteErrorMessage(error, 'Unable to update the note. Please try again.'),
      );
    } finally {
      setBusyActions((current) => {
        const next = { ...current };
        delete next[note.id];
        return next;
      });
    }
  }

  async function handleConfirmDelete(): Promise<void> {
    if (pendingDelete === null) {
      return;
    }

    const noteToDelete = pendingDelete;
    setDeleting(true);
    setDeleteError(null);

    try {
      await deleteNote(noteToDelete.id);
      setLoadState((current) =>
        current.status === 'ready'
          ? {
              status: 'ready',
              notes: current.notes.filter((note) => note.id !== noteToDelete.id),
            }
          : current,
      );
      setPendingDelete(null);
      toast.success('Note deleted.');
    } catch (error) {
      setDeleteError(
        getNoteErrorMessage(error, 'Unable to delete the note. Please try again.'),
      );
    } finally {
      setDeleting(false);
    }
  }

  const availableTags = tags.state.status === 'ready' ? tags.state.tags : [];
  const pageTitle =
    archive === 'archived'
      ? 'Archived notes'
      : archive === 'all'
        ? 'All notes'
        : 'Your notes';
  const countLabel =
    loadState.status === 'ready'
      ? `${loadState.notes.length} ${loadState.notes.length === 1 ? 'note' : 'notes'}${
          hasActiveFilters ? ' match the current filters' : ''
        }`
      : '';

  return (
    <AppShell
      title={pageTitle}
      mobileTitle="Your notes"
      tags={availableTags}
      actions={
        <NotesTransferControls
          onImported={() => {
            setAttempt((current) => current + 1);
            tags.reload();
          }}
        />
      }
    >
      <NoteFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        archive={archive}
        onArchiveChange={handleArchiveChange}
        pinned={pinned}
        onPinnedChange={setPinned}
        tagId={tagId}
        onTagChange={handleTagChange}
        tags={availableTags}
        tagsLoading={tags.state.status === 'loading'}
        hasActiveFilters={hasActiveFilters}
        onClear={handleClearFilters}
      />

      {tags.state.status === 'error' && (
        <div
          role="alert"
          className="app-alert app-alert--warning note-tags-alert"
        >
          <span>{tags.state.message}</span>
          <button
            type="button"
            onClick={tags.reload}
            className="app-btn app-btn--secondary"
          >
            Retry tags
          </button>
        </div>
      )}

      <section aria-label="Notes list" className="note-list-section">
        {loadState.status === 'loading' && (
          <div role="status" className="note-skeleton">
            <p className="note-skeleton__label">Loading notes…</p>
            {[0, 1, 2].map((item) => (
              <div key={item} aria-hidden="true" className="note-skeleton__row">
                <div className="note-skeleton__bar note-skeleton__bar--short" />
                <div className="note-skeleton__bar note-skeleton__bar--long" />
              </div>
            ))}
          </div>
        )}

        {loadState.status === 'error' && (
          <div className="note-state">
            <div role="alert" className="note-state__content">
              <Unplug aria-hidden="true" className="note-state__icon" />
              <h2 className="note-state__title">Notes could not load</h2>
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
          </div>
        )}

        {loadState.status === 'ready' &&
          loadState.notes.length === 0 &&
          hasActiveFilters && (
            <div className="note-state">
              <SearchX aria-hidden="true" className="note-state__icon" />
              <h2 className="note-state__title">No matching notes</h2>
              <p className="note-state__text">
                Try adjusting your search or filters to find what you are looking for.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="app-btn app-btn--primary note-state__action"
              >
                Clear all filters
              </button>
            </div>
          )}

        {loadState.status === 'ready' &&
          loadState.notes.length === 0 &&
          !hasActiveFilters && (
            <div className="note-state">
              <NotebookPen aria-hidden="true" className="note-state__icon" />
              <h2 className="note-state__title">No notes yet</h2>
              <p className="note-state__text">
                Create your first note to start capturing ideas, meeting notes, and
                reminders.
              </p>
              <Link to="/notes/new" className="app-btn app-btn--primary note-state__action">
                Create your first note
              </Link>
            </div>
          )}

        {loadState.status === 'ready' && loadState.notes.length > 0 && (
          <>
            <p className="sr-only" role="status" aria-live="polite">
              {countLabel}
            </p>
            <ul className="note-list">
              {loadState.notes.map((note) => (
                <li key={note.id}>
                  <NoteCard
                    note={note}
                    searchTerm={searchTerm}
                    pendingAction={busyActions[note.id] ?? null}
                    onDelete={(noteToDelete) => {
                      setDeleteError(null);
                      setPendingDelete(noteToDelete);
                    }}
                    onTogglePin={(noteToPin) => {
                      void handleTogglePin(noteToPin);
                    }}
                    onToggleArchive={(noteToArchive) => {
                      void handleToggleArchive(noteToArchive);
                    }}
                    onView={(noteToView) => {
                      setViewingNote(noteToView);
                    }}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {viewingNote !== null && (
        <NoteViewDialog
          note={viewingNote}
          onClose={() => {
            setViewingNote(null);
          }}
        />
      )}

      {pendingDelete !== null && (
        <ConfirmDialog
          title={`Delete “${pendingDelete.title}”?`}
          description="This permanently deletes the note."
          confirmLabel="Delete note"
          loadingLabel="Deleting…"
          loading={deleting}
          error={deleteError}
          onCancel={() => {
            setPendingDelete(null);
            setDeleteError(null);
          }}
          onConfirm={() => {
            void handleConfirmDelete();
          }}
        />
      )}
    </AppShell>
  );
}
