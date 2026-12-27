import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Pin, X } from 'lucide-react';
import type { NoteDto } from '../types';
import { formatNoteTimestamp } from '../utils/note-format';
import { RichTextContent } from './RichTextContent';

const focusableElementSelector = [
  'button:not([disabled])',
  '[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

interface NoteViewDialogProps {
  note: NoteDto;
  onClose: () => void;
}

export function NoteViewDialog({ note, onClose }: NoteViewDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const dialog = dialogRef.current;

      if (dialog === null) {
        return;
      }

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(focusableElementSelector),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (first === undefined || last === undefined) {
        event.preventDefault();
        return;
      }

      const activeElement = document.activeElement;

      if (event.shiftKey) {
        if (activeElement === first || !dialog.contains(activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (activeElement === last || !dialog.contains(activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, []);

  return (
    <div
      className="note-view-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="note-view-dialog"
      >
        <header className="note-view__header">
          <div className="note-view__heading">
            <p className="note-view__eyebrow">Note</p>
            <h2 id={titleId} className="note-view__title">
              {note.title}
            </h2>
            <p className="note-view__meta">
              <span>
                Updated{' '}
                <time dateTime={note.updatedAt}>
                  {formatNoteTimestamp(note.updatedAt)}
                </time>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Created{' '}
                <time dateTime={note.createdAt}>
                  {formatNoteTimestamp(note.createdAt)}
                </time>
              </span>
            </p>
            {(note.isPinned || note.isArchived) && (
              <div className="note-view__badges">
                {note.isPinned && (
                  <span className="note-view__badge">
                    <Pin aria-hidden="true" />
                    Pinned
                  </span>
                )}
                {note.isArchived && (
                  <span className="note-view__badge">
                    <Archive aria-hidden="true" />
                    Archived
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close note view"
            title="Close"
            className="app-icon-btn note-view__close"
          >
            <X aria-hidden="true" />
          </button>
        </header>

        {note.tags.length > 0 && (
          <ul aria-label={`Tags on ${note.title}`} className="note-view__tags">
            {note.tags.map((tag) => (
              <li key={tag.id} className="note-tag-chip">
                {tag.name}
              </li>
            ))}
          </ul>
        )}

        <div className="note-view__body" tabIndex={0} aria-label="Note content">
          <RichTextContent document={note.content} className="note-view__content" />
        </div>

        <footer className="note-view__footer">
          <Link
            to={`/notes/${note.id}`}
            onClick={onClose}
            className="app-btn app-btn--primary"
          >
            Edit note
          </Link>
          <button type="button" onClick={onClose} className="app-btn app-btn--secondary">
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}
