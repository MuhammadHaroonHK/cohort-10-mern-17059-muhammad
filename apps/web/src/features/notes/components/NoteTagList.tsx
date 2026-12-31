import type { NoteTagSummary } from '../types';

interface NoteTagListProps {
  className: string;
  noteTitle: string;
  tags: NoteTagSummary[];
}

export function NoteTagList({ className, noteTitle, tags }: NoteTagListProps) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <ul aria-label={`Tags on ${noteTitle}`} className={className}>
      {tags.map((tag) => (
        <li key={tag.id} className="note-tag-chip">
          {tag.name}
        </li>
      ))}
    </ul>
  );
}
