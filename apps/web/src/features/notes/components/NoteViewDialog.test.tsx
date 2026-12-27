import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import type { NoteDto } from '../types';
import { NoteViewDialog } from './NoteViewDialog';

function createNote(overrides: Partial<NoteDto> = {}): NoteDto {
  return {
    id: 'note-1',
    title: 'Database notes',
    content: {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Indexes' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'An index speeds up reads.' }],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: 'Faster lookups' }],
                },
              ],
            },
          ],
        },
        {
          type: 'blockquote',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Measure before optimizing.' }],
            },
          ],
        },
        {
          type: 'codeBlock',
          content: [{ type: 'text', text: 'CREATE INDEX idx_email ON users(email);' }],
        },
      ],
    },
    isPinned: true,
    isArchived: false,
    createdAt: '2026-12-15T09:00:00.000Z',
    updatedAt: '2026-12-15T10:00:00.000Z',
    tags: [{ id: 'tag-1', name: 'Study' }],
    ...overrides,
  };
}

function renderDialog(note = createNote(), onClose = jest.fn()) {
  const result = render(
    <MemoryRouter>
      <NoteViewDialog note={note} onClose={onClose} />
    </MemoryRouter>,
  );

  return { ...result, onClose };
}

describe('NoteViewDialog', () => {
  it('shows the full formatted note in a large dialog', () => {
    const { container } = renderDialog();

    const dialog = screen.getByRole('dialog', { name: 'Database notes' });
    expect(dialog).toHaveClass('note-view-dialog');
    expect(screen.getByRole('heading', { level: 1, name: 'Indexes' })).toBeInTheDocument();
    expect(screen.getByText('Faster lookups')).toBeInTheDocument();
    expect(container.querySelector('blockquote')).toHaveTextContent(
      'Measure before optimizing.',
    );
    expect(container.querySelector('pre code')).toHaveTextContent(
      'CREATE INDEX idx_email ON users(email);',
    );
    expect(screen.getByText('Pinned')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit note' })).toHaveAttribute(
      'href',
      '/notes/note-1',
    );
  });

  it('closes with the close button and Escape', async () => {
    const user = userEvent.setup();
    const { onClose } = renderDialog();

    await user.click(screen.getByRole('button', { name: 'Close note view' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
