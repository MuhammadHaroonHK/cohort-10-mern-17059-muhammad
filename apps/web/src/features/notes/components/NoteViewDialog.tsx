import { useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Pin, X } from 'lucide-react';
import { useDialogFocusTrap } from '../../../components/use-dialog-focus';
import type { NoteDto } from '../types';
import { formatNoteTimestamp } from '../utils/note-format';
import { NoteTagList } from './NoteTagList';
import { RichTextContent } from './RichTextContent';

interface NoteViewDialogProps {
  note: NoteDto;
  onClose: () => void;
}

export function NoteViewDialog({ note, onClose }: NoteViewDialogProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useDialogFocusTrap<HTMLDivElement>({
    initialFocusRef: closeButtonRef,
    onClose,
  });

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

        <NoteTagList
          className="note-view__tags"
          noteTitle={note.title}
          tags={note.tags}
        />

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
