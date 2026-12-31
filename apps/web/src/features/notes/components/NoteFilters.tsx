import { useId, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDialogFocusTrap } from '../../../components/use-dialog-focus';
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

interface FilterOption {
  label: string;
  value: string;
}

const archiveOptions: readonly FilterOption[] = [
  { label: 'Active notes', value: 'active' },
  { label: 'Archived notes', value: 'archived' },
  { label: 'All notes', value: 'all' },
];

const pinnedOptions: readonly FilterOption[] = [
  { label: 'Any pinned state', value: 'any' },
  { label: 'Pinned only', value: 'pinned' },
  { label: 'Unpinned only', value: 'unpinned' },
];

function getTagOptions(tags: TagDto[]): FilterOption[] {
  return [
    { label: 'All tags', value: '' },
    ...tags.map((tag) => ({ label: tag.name, value: tag.id })),
  ];
}

interface FilterSelectProps<TValue extends string> {
  disabled?: boolean;
  id: string;
  label: string;
  labelClassName: string;
  onChange: (value: TValue) => void;
  options: readonly FilterOption[];
  value: TValue;
  wrapperClassName?: string;
}

function FilterSelect<TValue extends string>({
  disabled = false,
  id,
  label,
  labelClassName,
  onChange,
  options,
  value,
  wrapperClassName,
}: FilterSelectProps<TValue>) {
  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <div
        className={`app-select-wrap${
          wrapperClassName !== undefined ? ` ${wrapperClassName}` : ''
        }`}
      >
        <select
          id={id}
          value={value}
          onChange={(event) => {
            onChange(event.target.value as TValue);
          }}
          disabled={disabled}
          className="app-select"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="app-select-wrap__chevron" />
      </div>
    </div>
  );
}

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
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useDialogFocusTrap<HTMLDivElement>({
    initialFocusRef: closeButtonRef,
    onClose,
  });

  return (
    <div className="filter-sheet-layer">
      <div className="app-overlay" aria-hidden="true" onMouseDown={onClose} />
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
          <FilterSelect<ArchiveFilter>
            id={showId}
            label="Show"
            labelClassName="app-field-label"
            value={archive}
            onChange={onArchiveChange}
            options={archiveOptions}
          />

          <FilterSelect<PinnedFilter>
            id={pinnedId}
            label="Pinned"
            labelClassName="app-field-label"
            value={pinned}
            onChange={onPinnedChange}
            options={pinnedOptions}
          />

          <FilterSelect<string>
            id={tagSelectId}
            label="Tag"
            labelClassName="app-field-label"
            value={tagId}
            onChange={onTagChange}
            options={getTagOptions(tags)}
            disabled={tagsLoading}
          />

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
        <FilterSelect<PinnedFilter>
          id={pinnedId}
          label="Pinned"
          labelClassName="sr-only"
          wrapperClassName="note-filter-select note-filter-select--pinned"
          value={pinned}
          onChange={onPinnedChange}
          options={pinnedOptions}
        />

        <FilterSelect<string>
          id={tagSelectId}
          label="Tag"
          labelClassName="sr-only"
          wrapperClassName="note-filter-select"
          value={tagId}
          onChange={onTagChange}
          options={getTagOptions(tags)}
          disabled={tagsLoading}
        />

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
