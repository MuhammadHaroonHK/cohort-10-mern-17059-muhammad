import type { Editor } from '@tiptap/react';
import { RichTextEditor } from '../../notes/components/RichTextEditor';
import type { TiptapDocument } from '../../notes/types';

export const DEMO_EDITOR_CONTENT: TiptapDocument = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 1 },
      content: [{ type: 'text', text: 'Lecture 6: Database indexing' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'An index helps the database ' },
        {
          type: 'text',
          marks: [{ type: 'bold' }],
          text: 'find rows without reading the whole table.',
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
              content: [{ type: 'text', text: 'Faster reads' }],
            },
          ],
        },
        {
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Slightly slower writes' }],
            },
          ],
        },
      ],
    },
    {
      type: 'paragraph',
    },
  ],
};

export function HeroEditorDemo() {
  function handleEditorCreate(createdEditor: Editor): void {
    let boldTextPosition: number | null = null;

    createdEditor.state.doc.descendants((node, position) => {
      if (
        boldTextPosition === null &&
        node.isText &&
        node.marks.some((mark) => mark.type.name === 'bold')
      ) {
        boldTextPosition = position + 1;
        return false;
      }

      return true;
    });

    if (boldTextPosition !== null) {
      createdEditor.commands.setTextSelection(boldTextPosition);
    }
  }

  return (
    <div className="landing-editor">
      <RichTextEditor
        content={DEMO_EDITOR_CONTENT}
        onCreate={handleEditorCreate}
      />
      <p className="landing-editor__caption">Try the editor. This demo is not saved.</p>
    </div>
  );
}
