import { useId, useState, type FormEvent } from 'react';
import { Pencil, Tag, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import type { TagsLoadState } from '../hooks/use-tags';
import type { CreateTagInput, RenameTagInput, TagDto } from '../types';
import { getTagErrorMessage, getTagFieldError } from '../utils/tag-errors';
import { validateTagName } from '../validation';

interface TagManagerProps {
  state: TagsLoadState;
  onCreate: (input: CreateTagInput) => Promise<TagDto>;
  onDelete: (tagId: string) => Promise<void>;
  onRename: (tagId: string, input: RenameTagInput) => Promise<TagDto>;
  onRetry: () => void;
  onTagCreated?: (tag: TagDto) => void;
  onTagDeleted?: (tagId: string) => void;
  onTagRenamed?: (tag: TagDto) => void;
}

export function TagManager({
  state,
  onCreate,
  onDelete,
  onRename,
  onRetry,
  onTagCreated,
  onTagDeleted,
  onTagRenamed,
}: TagManagerProps) {
  const createInputId = useId();
  const [newTagName, setNewTagName] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<TagDto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const busy = creating || renaming || deleting;

  async function handleCreate(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const validationError = validateTagName(newTagName);
    setCreateError(validationError ?? null);

    if (validationError !== undefined) {
      return;
    }

    setCreating(true);

    try {
      const tag = await onCreate({ name: newTagName.trim() });
      setNewTagName('');
      setCreateError(null);
      toast.success('Tag created.');
      onTagCreated?.(tag);
    } catch (error) {
      setCreateError(
        getTagFieldError(error, 'name') ??
          getTagErrorMessage(error, 'Unable to create the tag. Please try again.'),
      );
    } finally {
      setCreating(false);
    }
  }

  function startRename(tag: TagDto): void {
    setEditingTagId(tag.id);
    setEditingName(tag.name);
    setRenameError(null);
  }

  function cancelRename(): void {
    setEditingTagId(null);
    setEditingName('');
    setRenameError(null);
  }

  async function handleRename(
    event: FormEvent<HTMLFormElement>,
    tag: TagDto,
  ): Promise<void> {
    event.preventDefault();
    const validationError = validateTagName(editingName);
    setRenameError(validationError ?? null);

    if (validationError !== undefined) {
      return;
    }

    setRenaming(true);

    try {
      const updated = await onRename(tag.id, { name: editingName.trim() });
      cancelRename();
      toast.success('Tag renamed.');
      onTagRenamed?.(updated);
    } catch (error) {
      setRenameError(
        getTagFieldError(error, 'name') ??
          getTagErrorMessage(error, 'Unable to rename the tag. Please try again.'),
      );
    } finally {
      setRenaming(false);
    }
  }

  async function handleDeleteConfirm(): Promise<void> {
    if (pendingDelete === null) {
      return;
    }

    const tagToDelete = pendingDelete;
    setDeleting(true);
    setDeleteError(null);

    try {
      await onDelete(tagToDelete.id);
      setPendingDelete(null);

      if (editingTagId === tagToDelete.id) {
        cancelRename();
      }

      toast.success('Tag deleted.');
      onTagDeleted?.(tagToDelete.id);
    } catch (error) {
      setDeleteError(
        getTagErrorMessage(error, 'Unable to delete the tag. Please try again.'),
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section aria-label="Manage tags" className="tag-manager">
      {state.status === 'loading' && (
        <p role="status" className="tag-manager__status">
          Loading tags…
        </p>
      )}

      {state.status === 'error' && (
        <div className="app-alert app-alert--error tag-manager__error">
          <p role="alert" className="app-alert__text">
            {state.message}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="app-btn app-btn--secondary tag-manager__retry"
          >
            Retry
          </button>
        </div>
      )}

      {state.status === 'ready' && (
        <>
          <form onSubmit={handleCreate} noValidate className="tag-manager__form">
            <label htmlFor={createInputId} className="app-field-label">
              New tag
            </label>
            <div className="app-input-wrap">
              <span className="app-input-wrap__icon">
                <Tag aria-hidden="true" />
              </span>
              <input
                id={createInputId}
                type="text"
                value={newTagName}
                onChange={(event) => {
                  setNewTagName(event.target.value);
                  setCreateError(null);
                }}
                maxLength={60}
                placeholder="e.g. Work"
                aria-invalid={createError !== null ? true : undefined}
                aria-describedby={createError !== null ? `${createInputId}-error` : undefined}
                className={`app-input app-input--with-icon${
                  createError !== null ? ' app-input--invalid' : ''
                }`}
              />
            </div>
            {createError !== null && (
              <p
                id={`${createInputId}-error`}
                role="alert"
                className="app-field-error"
              >
                {createError}
              </p>
            )}
            <button
              type="submit"
              disabled={creating}
              className="app-btn app-btn--primary tag-manager__create-btn"
            >
              {creating && <span className="app-spinner" aria-hidden="true" />}
              {creating ? 'Creating…' : 'Create tag'}
            </button>
          </form>

          {state.tags.length === 0 ? (
            <p className="tag-manager__empty">
              No tags yet. Create your first tag above.
            </p>
          ) : (
            <ul aria-label="Your tags" className="tag-list">
              {state.tags.map((tag) => {
                const isEditing = editingTagId === tag.id;
                const renameInputId = `rename-tag-${tag.id}`;
                const renameErrorId = `${renameInputId}-error`;

                return (
                  <li key={tag.id} className="tag-row">
                    {isEditing ? (
                      <form
                        onSubmit={(event) => {
                          void handleRename(event, tag);
                        }}
                        noValidate
                        className="tag-row__edit"
                      >
                        <div className="tag-row__edit-field">
                          <label htmlFor={renameInputId} className="sr-only">
                            New name for tag {tag.name}
                          </label>
                          <input
                            id={renameInputId}
                            type="text"
                            value={editingName}
                            onChange={(event) => {
                              setEditingName(event.target.value);
                              setRenameError(null);
                            }}
                            maxLength={60}
                            aria-invalid={renameError !== null ? true : undefined}
                            aria-describedby={
                              renameError !== null ? renameErrorId : undefined
                            }
                            className={`app-input${
                              renameError !== null ? ' app-input--invalid' : ''
                            }`}
                          />
                          {renameError !== null && (
                            <p
                              id={renameErrorId}
                              role="alert"
                              className="app-field-error"
                            >
                              {renameError}
                            </p>
                          )}
                        </div>
                        <div className="tag-row__edit-actions">
                          <button
                            type="submit"
                            disabled={renaming}
                            className="app-btn app-btn--primary"
                          >
                            {renaming ? 'Saving…' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={cancelRename}
                            disabled={renaming}
                            className="app-btn app-btn--secondary"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <span className="tag-row__name">{tag.name}</span>
                        <div className="tag-row__actions">
                          <button
                            type="button"
                            onClick={() => {
                              startRename(tag);
                            }}
                            disabled={busy}
                            aria-label={`Rename tag ${tag.name}`}
                            title="Rename tag"
                            className="app-icon-btn"
                          >
                            <Pencil aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null);
                              setPendingDelete(tag);
                            }}
                            disabled={busy}
                            aria-label={`Delete tag ${tag.name}`}
                            title="Delete tag"
                            className="app-icon-btn app-icon-btn--danger"
                          >
                            <Trash2 aria-hidden="true" />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <p className="tag-manager__helper">
            Deleting a tag removes it from every note.
          </p>
        </>
      )}

      {pendingDelete !== null && (
        <ConfirmDialog
          title={`Delete “${pendingDelete.name}”?`}
          description="This removes the tag from every note that uses it."
          confirmLabel="Delete tag"
          loadingLabel="Deleting…"
          loading={deleting}
          error={deleteError}
          onCancel={() => {
            setPendingDelete(null);
            setDeleteError(null);
          }}
          onConfirm={() => {
            void handleDeleteConfirm();
          }}
        />
      )}
    </section>
  );
}
