import { EditorContent, Extension, useEditor } from '@tiptap/react';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import StarterKit from '@tiptap/starter-kit';
import { EditorToolbar } from '../../notes/components/EditorToolbar';
import type { TiptapDocument } from '../../notes/types';

const PLACEHOLDER_KEY = new PluginKey('landingEditorPlaceholder');

const LandingPlaceholder = Extension.create({
  name: 'landingEditorPlaceholder',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: PLACEHOLDER_KEY,
        props: {
          decorations(state) {
            const decorations: Decoration[] = [];

            state.doc.descendants((node, pos) => {
              if (node.type.name === 'paragraph' && node.content.size === 0) {
                decorations.push(
                  Decoration.node(pos, pos + node.nodeSize, {
                    class: 'landing-editor__empty-paragraph',
                    'data-placeholder': 'Type here to try it',
                  }),
                );
              }

              return true;
            });

            return DecorationSet.create(state.doc, decorations);
          },
        },
      }),
    ];
  },
});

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
  const editor = useEditor({
    extensions: [StarterKit, LandingPlaceholder],
    content: DEMO_EDITOR_CONTENT,
    editorProps: {
      attributes: {
        'aria-label': 'Note content',
        'aria-multiline': 'true',
        class: 'tiptap landing-editor__tiptap',
        role: 'textbox',
      },
    },
    onCreate: ({ editor: createdEditor }) => {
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
    },
  });

  return (
    <div className="landing-editor">
      <div className="landing-editor__card">
        <EditorToolbar editor={editor} variant="landing" />
        <EditorContent editor={editor} />
      </div>
      <p className="landing-editor__caption">Try the editor. This demo is not saved.</p>
    </div>
  );
}
