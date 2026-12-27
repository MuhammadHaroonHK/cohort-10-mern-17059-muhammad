import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { setNoteTags } from '../../notes/api/notes-api';
import type { NoteDto } from '../../notes/types';
import { getNoteErrorMessage } from '../../notes/utils/note-errors';
import { useTags } from '../hooks/use-tags';
import type { TagDto } from '../types';

interface NoteTagPickerProps {
  note: NoteDto;
  onTagsUpdated: (note: NoteDto) => void;
}

export function NoteTagPicker({ note, onTagsUpdated }: NoteTagPickerProps) {
  const tags = useTags();
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(() =>
    note.tags.map((tag) => tag.id),
  );
  const [pendingTagId, setPendingTagId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle(tag: TagDto): Promise<void> {
    if (pendingTagId !== null) {
      return;
    }

    const isSelected = selectedTagIds.includes(tag.id);
    const nextTagIds = isSelected
      ? selectedTagIds.filter((tagId) => tagId !== tag.id)
      : [...selectedTagIds, tag.id];

    setPendingTagId(tag.id);
    setError(null);

    try {
      const response = await setNoteTags(note.id, nextTagIds);
      setSelectedTagIds(response.note.tags.map((updatedTag) => updatedTag.id));
      onTagsUpdated(response.note);
      toast.success(isSelected ? `Tag "${tag.name}" removed.` : `Tag "${tag.name}" added.`);
    } catch (caught: unknown) {
      setError(
        getNoteErrorMessage(
          caught,
          'Unable to update the note tags. Please try again.',
        ),
      );
    } finally {
      setPendingTagId(null);
    }
  }

  return (
    <section aria-labelledby="note-tags-heading" className="editor-tags">
      <h2 id="note-tags-heading" className="editor-tags__heading">
        Tags
      </h2>

      {tags.state.status === 'loading' && (
        <p role="status" className="editor-tags__helper">
          Loading tags…
        </p>
      )}

      {tags.state.status === 'error' && (
        <div className="app-alert app-alert--error editor-tags__error">
          <p role="alert" className="app-alert__text">
            {tags.state.message}
          </p>
          <button
            type="button"
            onClick={tags.reload}
            className="app-btn app-btn--secondary editor-tags__retry"
          >
            Retry
          </button>
        </div>
      )}

      {tags.state.status === 'ready' && tags.state.tags.length === 0 && (
        <p className="editor-tags__note">
          No tags available yet. Create tags from the dashboard to organize this note.
        </p>
      )}

      {tags.state.status === 'ready' && tags.state.tags.length > 0 && (
        <div
          role="group"
          aria-label="Note tags"
          aria-busy={pendingTagId !== null}
          className="tag-picker"
        >
          {tags.state.tags.map((tag) => {
            const isSelected = selectedTagIds.includes(tag.id);

            return (
              <button
                key={tag.id}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${isSelected ? 'Remove' : 'Add'} tag ${tag.name}`}
                disabled={pendingTagId !== null}
                onClick={() => {
                  void handleToggle(tag);
                }}
                className="tag-picker__chip"
              >
                {isSelected ? (
                  <Check aria-hidden="true" />
                ) : (
                  <Plus aria-hidden="true" />
                )}
                <span>{tag.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {error !== null && (
        <p role="alert" className="app-field-error editor-tags__error">
          {error}
        </p>
      )}

      {tags.state.status === 'ready' && (
        <p
          role="status"
          aria-live="polite"
          className="editor-tags__helper"
        >
          {pendingTagId !== null ? 'Saving tags…' : 'Tag changes save immediately.'}
        </p>
      )}
    </section>
  );
}
