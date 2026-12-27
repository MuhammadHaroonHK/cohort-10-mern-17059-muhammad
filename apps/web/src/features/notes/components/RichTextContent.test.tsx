import { render, screen } from '@testing-library/react';
import type { TiptapDocument } from '../types';
import { RichTextContent } from './RichTextContent';

const document: TiptapDocument = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 1 },
      content: [{ type: 'text', text: 'Project plan' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Review ' },
        {
          type: 'text',
          text: 'the roadmap',
          marks: [{ type: 'bold' }, { type: 'italic' }],
        },
      ],
    },
    {
      type: 'bulletList',
      content: [
        {
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'First task' }],
            },
          ],
        },
      ],
    },
    {
      type: 'orderedList',
      attrs: { start: 2 },
      content: [
        {
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Second step' }],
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
          content: [{ type: 'text', text: 'Keep it simple.' }],
        },
      ],
    },
    {
      type: 'codeBlock',
      content: [{ type: 'text', text: 'const answer = 42;' }],
    },
  ],
};

describe('RichTextContent', () => {
  it('renders rich note blocks with the same structure as the editor', () => {
    const { container } = render(<RichTextContent document={document} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Project plan' }),
    ).toBeInTheDocument();
    expect(container.querySelector('ul li')).toHaveTextContent('First task');
    expect(container.querySelector('ol')).toHaveAttribute('start', '2');
    expect(container.querySelector('blockquote')).toHaveTextContent(
      'Keep it simple.',
    );
    expect(container.querySelector('pre code')).toHaveTextContent(
      'const answer = 42;',
    );

    const markedText = container.querySelector('em strong');
    expect(markedText).toHaveTextContent('the roadmap');
  });

  it('renders an empty document without errors', () => {
    const { container } = render(
      <RichTextContent document={{ type: 'doc', content: [] }} />,
    );

    expect(container.querySelector('.rich-text-content')).toBeInTheDocument();
  });
});
