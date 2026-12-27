import { Fragment, type ReactNode } from 'react';
import type { TiptapDocument, TiptapMark, TiptapNode } from '../types';

interface RichTextContentProps {
  document: TiptapDocument;
  className?: string;
}

const headingTagByLevel = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6',
} as const;

function getNodeText(node: TiptapNode): string {
  if (node.type === 'text') {
    return node.text ?? '';
  }

  if (node.type === 'hardBreak') {
    return '\n';
  }

  return (node.content ?? []).map(getNodeText).join('');
}

function applyMarks(
  children: ReactNode,
  marks: TiptapMark[] | undefined,
  keyPrefix: string,
): ReactNode {
  if (marks === undefined || marks.length === 0) {
    return children;
  }

  let result = children;

  marks.forEach((mark, index) => {
    const key = `${keyPrefix}-mark-${index}`;

    switch (mark.type) {
      case 'bold':
        result = <strong key={key}>{result}</strong>;
        break;
      case 'italic':
        result = <em key={key}>{result}</em>;
        break;
      case 'strike':
        result = <s key={key}>{result}</s>;
        break;
      case 'code':
        result = <code key={key}>{result}</code>;
        break;
      case 'underline':
        result = <u key={key}>{result}</u>;
        break;
      case 'link': {
        const href = typeof mark.attrs?.href === 'string' ? mark.attrs.href : null;

        if (href !== null && /^(https?:|mailto:)/i.test(href)) {
          result = (
            <a key={key} href={href} target="_blank" rel="noreferrer noopener">
              {result}
            </a>
          );
        }
        break;
      }
      default:
        break;
    }
  });

  return result;
}

function renderNode(node: TiptapNode, key: string): ReactNode {
  if (node.type === 'text') {
    return applyMarks(node.text ?? '', node.marks, key);
  }

  if (node.type === 'hardBreak') {
    return <br key={key} />;
  }

  if (node.type === 'horizontalRule') {
    return <hr key={key} />;
  }

  if (node.type === 'codeBlock') {
    return (
      <pre key={key}>
        <code>{getNodeText(node)}</code>
      </pre>
    );
  }

  const children = (node.content ?? []).map((child, index) =>
    renderNode(child, `${key}-${index}`),
  );

  switch (node.type) {
    case 'paragraph':
      return <p key={key}>{children}</p>;
    case 'heading': {
      const rawLevel = node.attrs?.level;
      const level = typeof rawLevel === 'number' ? Math.trunc(rawLevel) : 1;
      const clampedLevel = Math.min(6, Math.max(1, level)) as keyof typeof headingTagByLevel;
      const HeadingTag = headingTagByLevel[clampedLevel];

      return <HeadingTag key={key}>{children}</HeadingTag>;
    }
    case 'bulletList':
      return <ul key={key}>{children}</ul>;
    case 'orderedList': {
      const rawStart = node.attrs?.start;
      const start =
        typeof rawStart === 'number' && Number.isFinite(rawStart)
          ? rawStart
          : undefined;

      return (
        <ol key={key} start={start}>
          {children}
        </ol>
      );
    }
    case 'listItem':
      return <li key={key}>{children}</li>;
    case 'blockquote':
      return <blockquote key={key}>{children}</blockquote>;
    case 'doc':
      return <Fragment key={key}>{children}</Fragment>;
    default:
      return children.length > 0 ? <div key={key}>{children}</div> : null;
  }
}

export function RichTextContent({ document, className = '' }: RichTextContentProps) {
  const nodes = document.content ?? [];

  return (
    <div
      className={`tiptap rich-text-content${className.length > 0 ? ` ${className}` : ''}`}
    >
      {nodes.map((node, index) => renderNode(node, `node-${index}`))}
    </div>
  );
}
