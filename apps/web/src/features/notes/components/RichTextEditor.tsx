import { useEffect } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { TiptapDocument } from '../types';
import { EditorToolbar } from './EditorToolbar';

interface RichTextEditorProps {
  content: TiptapDocument;
  ariaLabel?: string;
  className?: string;
  onCreate?: (editor: Editor) => void;
  onEditorReady?: (editor: Editor | null) => void;
  onUpdate?: () => void;
}

/**
 * Shared Tiptap editor used by both the dashboard note editor and the landing
 * page demo so both places present the same toolbar, borders, and content style.
 */
export function RichTextEditor({
  content,
  ariaLabel = 'Note content',
  className = '',
  onCreate,
  onEditorReady,
  onUpdate,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    editorProps: {
      attributes: {
        'aria-label': ariaLabel,
        'aria-multiline': 'true',
        class:
          'tiptap min-h-[20rem] w-full px-5 py-4 text-base leading-7 text-slate-800 focus:outline-none',
        role: 'textbox',
      },
    },
    onCreate: ({ editor: createdEditor }) => {
      onCreate?.(createdEditor);
    },
    onUpdate: () => {
      onUpdate?.();
    },
  });

  useEffect(() => {
    onEditorReady?.(editor);

    return () => {
      onEditorReady?.(null);
    };
  }, [editor, onEditorReady]);

  return (
    <div
      className={`rich-editor overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 ${className}`.trim()}
    >
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
