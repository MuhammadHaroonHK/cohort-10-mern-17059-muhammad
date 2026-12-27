import { Link } from 'react-router-dom';
import { Archive, Eye, Pin, PinOff, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { NoteDto } from '../types';
import { createNotePreview } from '../utils/note-content';
import { formatNoteListTimestamp, formatNoteTimestamp } from '../utils/note-format';

export type NoteCardAction = 'pin' | 'archive';

interface NoteCardProps {
  note: NoteDto;
  pendingAction?: NoteCardAction | null;
  searchTerm?: string;
  onDelete: (note: NoteDto) => void;
  onToggleArchive: (note: NoteDto) => void;
  onTogglePin: (note: NoteDto) => void;
  onView: (note: NoteDto) => void;
}

export function highlightText(text: string, query: string): ReactNode {
  const needle = query.trim();

  if (needle.length === 0) {
    return text;
  }

  const lowerText = text.toLocaleLowerCase();
  const lowerNeedle = needle.toLocaleLowerCase();
  const parts: ReactNode[] = [];
  let cursor = 0;
  let matchIndex = lowerText.indexOf(lowerNeedle);

  while (matchIndex !== -1) {
    if (matchIndex > cursor) {
      parts.push(text.slice(cursor, matchIndex));
    }

    const matchEnd = matchIndex + needle.length;
    parts.push(
      <mark key={`${matchIndex}-${matchEnd}`} className="note-highlight">
        {text.slice(matchIndex, matchEnd)}
      </mark>,
    );
    cursor = matchEnd;
    matchIndex = lowerText.indexOf(lowerNeedle, cursor);
  }

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return parts.length > 0 ? parts : text;
}

export function NoteCard({
  note,
  pendingAction = null,
  searchTerm = '',
  onDelete,
  onToggleArchive,
  onTogglePin,
  onView,
}: NoteCardProps) {
  const preview = createNotePreview(note.content);
  const isBusy = pendingAction !== null;

  return (
    <article className="note-row" aria-busy={isBusy}>
      <div className="note-row__main">
        <div className="note-row__heading">
          <h2 className="note-row__title">
            <Link to={`/notes/${note.id}`}>
              {highlightText(note.title, searchTerm)}
            </Link>
          </h2>

          {note.isPinned && (
            <span className="note-row__status">
              <Pin aria-hidden="true" />
              Pinned
            </span>
          )}
          {note.isArchived && (
            <span className="note-row__status">
              <Archive aria-hidden="true" />
              Archived
            </span>
          )}
        </div>

        <p className="note-row__preview">{highlightText(preview, searchTerm)}</p>

        {note.tags.length > 0 && (
          <ul aria-label={`Tags on ${note.title}`} className="note-row__tags">
            {note.tags.map((tag) => (
              <li key={tag.id} className="note-tag-chip">
                {tag.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="note-row__side">
        <time
          className="note-row__time"
          dateTime={note.updatedAt}
          title={formatNoteTimestamp(note.updatedAt)}
        >
          {formatNoteListTimestamp(note.updatedAt)}
        </time>

        <div className="note-row__actions">
          <button
            type="button"
            onClick={() => {
              onView(note);
            }}
            aria-label={`View note ${note.title}`}
            title="View note"
            className="app-icon-btn note-row__view-btn"
          >
            <Eye aria-hidden="true" />
            <span>View</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onTogglePin(note);
            }}
            disabled={isBusy}
            aria-label={`${note.isPinned ? 'Unpin' : 'Pin'} note ${note.title}`}
            title={note.isPinned ? 'Unpin note' : 'Pin note'}
            className="app-icon-btn"
          >
            {note.isPinned ? (
              <PinOff aria-hidden="true" />
            ) : (
              <Pin aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              onToggleArchive(note);
            }}
            disabled={isBusy}
            aria-label={`${note.isArchived ? 'Restore' : 'Archive'} note ${note.title}`}
            title={note.isArchived ? 'Restore note' : 'Archive note'}
            className="app-icon-btn"
          >
            <Archive aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              onDelete(note);
            }}
            disabled={isBusy}
            aria-label={`Delete note ${note.title}`}
            title="Delete note"
            className="app-icon-btn app-icon-btn--danger"
          >
            <Trash2 aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
