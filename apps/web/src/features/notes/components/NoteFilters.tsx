import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { TagDto } from '../../tags/types';
import type { ArchiveFilter, PinnedFilter } from '../utils/note-filters';

interface NoteFiltersProps {
  archive: ArchiveFilter;
  hasActiveFilters: boolean;
  onArchiveChange: (value: ArchiveFilter) => void;
  onClear: () => void;
  onPinnedChange: (value: PinnedFilter) => void;
  onSearchChange: (value: string) => void;
  onTagChange: (value: string) => void;
  pinned: PinnedFilter;
  search: string;
  tagId: string;
  tags: TagDto[];
  tagsLoading?: boolean;
}

const focusableSelector = [
  'button:not([disabled])',
  '[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

interface FilterSheetProps {
  archive: ArchiveFilter;
  onArchiveChange: (value: ArchiveFilter) => void;
  onClose: () => void;
  onPinnedChange: (value: PinnedFilter) => void;
  onTagChange: (value: string) => void;
  pinned: PinnedFilter;
  tagId: string;
  tags: TagDto[];
  tagsLoading: boolean;
}

function FilterSheet({
  archive,
  onArchiveChange,
  onClose,
  onPinnedChange,
  onTagChange,
  pinned,
  tagId,
  tags,
  tagsLoading,
}: FilterSheetProps) {
  const showId = useId();
  const pinnedId = useId();
  const tagSelectId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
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

      const sheet = sheetRef.current;

      if (sheet === null) {
        return;
      }

      const focusable = Array.from(
        sheet.querySelectorAll<HTMLElement>(focusableSelector),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (first === undefined || last === undefined) {
        event.preventDefault();
        return;
      }

      const activeElement = document.activeElement;

      if (event.shiftKey) {
        if (activeElement === first || !sheet.contains(activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (activeElement === last || !sheet.contains(activeElement)) {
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
    <div className="filter-sheet-layer">
      <div
        className="app-overlay"
        aria-hidden="true"
        onMouseDown={onClose}
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-sheet-title"
        className="filter-sheet"
      >
        <div className="filter-sheet__header">
          <h2 id="filter-sheet-title" className="filter-sheet__title">
            Filters
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="app-icon-btn"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <form
          className="filter-sheet__fields"
          onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            onClose();
          }}
        >
          <div>
            <label htmlFor={showId} className="app-field-label">
              Show
            </label>
            <div className="app-select-wrap">
              <select
                id={showId}
                value={archive}
                onChange={(event) => {
                  onArchiveChange(event.target.value as ArchiveFilter);
                }}
                className="app-select"
              >
                <option value="active">Active notes</option>
                <option value="archived">Archived notes</option>
                <option value="all">All notes</option>
              </select>
              <ChevronDown aria-hidden="true" className="app-select-wrap__chevron" />
            </div>
          </div>

          <div>
            <label htmlFor={pinnedId} className="app-field-label">
              Pinned
            </label>
            <div className="app-select-wrap">
              <select
                id={pinnedId}
                value={pinned}
                onChange={(event) => {
                  onPinnedChange(event.target.value as PinnedFilter);
                }}
                className="app-select"
              >
                <option value="any">Any pinned state</option>
                <option value="pinned">Pinned only</option>
                <option value="unpinned">Unpinned only</option>
              </select>
              <ChevronDown aria-hidden="true" className="app-select-wrap__chevron" />
            </div>
          </div>

          <div>
            <label htmlFor={tagSelectId} className="app-field-label">
              Tag
            </label>
            <div className="app-select-wrap">
              <select
                id={tagSelectId}
                value={tagId}
                onChange={(event) => {
                  onTagChange(event.target.value);
                }}
                disabled={tagsLoading}
                className="app-select"
              >
                <option value="">All tags</option>
                {tags.map((tag) => (
                  <option key={tag.id} value={tag.id}>
                    {tag.name}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" className="app-select-wrap__chevron" />
            </div>
          </div>

          <div className="filter-sheet__actions">
            <button type="submit" className="app-btn app-btn--primary">
              Show notes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function NoteFilters({
  archive,
  hasActiveFilters,
  onArchiveChange,
  onClear,
  onPinnedChange,
  onSearchChange,
  onTagChange,
  pinned,
  search,
  tagId,
  tags,
  tagsLoading = false,
}: NoteFiltersProps) {
  const searchId = useId();
  const pinnedId = useId();
  const tagSelectId = useId();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <section aria-label="Note filters" className="note-filters">
      <div className="note-search">
        <label htmlFor={searchId} className="sr-only">
          Search notes
        </label>
        <Search aria-hidden="true" className="note-search__icon" />
        <input
          id={searchId}
          type="search"
          value={search}
          onChange={(event) => {
            onSearchChange(event.target.value);
          }}
          placeholder="Search titles and note text"
          className="app-input"
        />
      </div>

      <div className="note-filters__desktop-row">
        <div>
          <label htmlFor={pinnedId} className="sr-only">
            Pinned
          </label>
          <div className="app-select-wrap note-filter-select note-filter-select--pinned">
            <select
              id={pinnedId}
              value={pinned}
              onChange={(event) => {
                onPinnedChange(event.target.value as PinnedFilter);
              }}
              className="app-select"
            >
              <option value="any">Any pinned state</option>
              <option value="pinned">Pinned only</option>
              <option value="unpinned">Unpinned only</option>
            </select>
            <ChevronDown aria-hidden="true" className="app-select-wrap__chevron" />
          </div>
        </div>

        <div>
          <label htmlFor={tagSelectId} className="sr-only">
            Tag
          </label>
          <div className="app-select-wrap note-filter-select">
            <select
              id={tagSelectId}
              value={tagId}
              onChange={(event) => {
                onTagChange(event.target.value);
              }}
              disabled={tagsLoading}
              className="app-select"
            >
              <option value="">All tags</option>
              {tags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="app-select-wrap__chevron" />
          </div>
        </div>

        <button
          type="button"
          onClick={onClear}
          disabled={!hasActiveFilters}
          className="app-btn app-btn--ghost note-filter-clear"
        >
          Clear filters
        </button>
      </div>

      <div className="note-filters__mobile-row">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          onClick={() => {
            setSheetOpen(true);
          }}
          className="app-btn app-btn--secondary"
        >
          <SlidersHorizontal aria-hidden="true" />
          <span>Filters</span>
        </button>
        <Link to="/notes/new" className="app-btn app-btn--primary">
          <Plus aria-hidden="true" />
          <span>New note</span>
        </Link>
      </div>

      {tagsLoading && (
        <p className="note-filters__loading-tags">Loading tags…</p>
      )}

      {sheetOpen && (
        <FilterSheet
          archive={archive}
          onArchiveChange={onArchiveChange}
          onClose={() => {
            setSheetOpen(false);
          }}
          onPinnedChange={onPinnedChange}
          onTagChange={onTagChange}
          pinned={pinned}
          tagId={tagId}
          tags={tags}
          tagsLoading={tagsLoading}
        />
      )}
    </section>
  );
}
