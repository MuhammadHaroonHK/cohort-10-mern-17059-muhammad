import { noteRules } from '../config/notes.js';
import type { TiptapDocument } from '../types/note.js';
import { fieldValidationError } from '../utils/http-errors.js';

const noteTypePattern = /^[A-Za-z][A-Za-z0-9_-]*$/;
const documentKeys = new Set(['type', 'content']);
const nodeKeys = new Set(['type', 'text', 'attrs', 'marks', 'content']);
const markKeys = new Set(['type', 'attrs']);

interface ValidationState {
  field: string;
  nodeCount: number;
  textLength: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function rejectUnknownKeys(
  value: Record<string, unknown>,
  allowedKeys: ReadonlySet<string>,
  label: string,
  field: string,
): void {
  for (const key of Object.keys(value)) {
    if (!allowedKeys.has(key)) {
      throw fieldValidationError(field, `${label} contains an unsupported field.`);
    }
  }
}

function validateJsonValue(value: unknown, depth: number, field: string): void {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return;
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw fieldValidationError(
        field,
        'Rich-text attributes must contain valid JSON values.',
      );
    }

    return;
  }

  if (depth > noteRules.contentMaxAttributeDepth) {
    throw fieldValidationError(field, 'Rich-text attributes are nested too deeply.');
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      validateJsonValue(item, depth + 1, field);
    }

    return;
  }

  if (isRecord(value)) {
    for (const item of Object.values(value)) {
      validateJsonValue(item, depth + 1, field);
    }

    return;
  }

  throw fieldValidationError(field, 'Rich-text attributes must contain valid JSON values.');
}

function validateType(value: unknown, label: string, field: string): string {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.length > noteRules.contentMaxTypeLength ||
    !noteTypePattern.test(value)
  ) {
    throw fieldValidationError(field, `${label} must have a valid type.`);
  }

  return value;
}

function validateAttrs(attrs: unknown, label: string, field: string): void {
  if (!isRecord(attrs)) {
    throw fieldValidationError(field, `${label} attributes must be an object.`);
  }

  validateJsonValue(attrs, 0, field);
}

function validateMark(mark: unknown, field: string): void {
  if (!isRecord(mark)) {
    throw fieldValidationError(field, 'Each rich-text mark must be an object.');
  }

  rejectUnknownKeys(mark, markKeys, 'A rich-text mark', field);
  validateType(mark.type, 'Each rich-text mark', field);

  if (mark.attrs !== undefined) {
    validateAttrs(mark.attrs, 'Rich-text mark', field);
  }
}

function validateNode(node: unknown, depth: number, state: ValidationState): void {
  if (depth > noteRules.contentMaxDepth) {
    throw fieldValidationError(state.field, 'Rich-text content is nested too deeply.');
  }

  if (!isRecord(node)) {
    throw fieldValidationError(state.field, 'Each rich-text node must be an object.');
  }

  state.nodeCount += 1;

  if (state.nodeCount > noteRules.contentMaxNodes) {
    throw fieldValidationError(state.field, 'Rich-text content contains too many nodes.');
  }

  rejectUnknownKeys(node, nodeKeys, 'A rich-text node', state.field);
  const type = validateType(node.type, 'Each rich-text node', state.field);

  if (node.attrs !== undefined) {
    validateAttrs(node.attrs, 'Rich-text node', state.field);
  }

  if (node.marks !== undefined) {
    if (!Array.isArray(node.marks) || node.marks.length > noteRules.contentMaxMarksPerNode) {
      throw fieldValidationError(
        state.field,
        'Rich-text marks must be an array within the allowed size.',
      );
    }

    for (const mark of node.marks) {
      validateMark(mark, state.field);
    }
  }

  const hasText = node.text !== undefined;
  const hasContent = node.content !== undefined;

  if (hasText && hasContent) {
    throw fieldValidationError(
      state.field,
      'A rich-text node cannot contain both text and child nodes.',
    );
  }

  if (type === 'text') {
    if (typeof node.text !== 'string') {
      throw fieldValidationError(
        state.field,
        'Every text node must contain a text string.',
      );
    }

    state.textLength += node.text.length;

    if (state.textLength > noteRules.contentMaxTextLength) {
      throw fieldValidationError(state.field, 'Rich-text content contains too much text.');
    }

    return;
  }

  if (hasText) {
    throw fieldValidationError(state.field, 'Only text nodes may contain a text value.');
  }

  if (hasContent) {
    if (!Array.isArray(node.content)) {
      throw fieldValidationError(
        state.field,
        'Rich-text node content must be an array of nodes.',
      );
    }

    for (const child of node.content) {
      validateNode(child, depth + 1, state);
    }
  }
}

export function parseNoteContent(input: unknown, field = 'content'): TiptapDocument {
  if (!isRecord(input)) {
    throw fieldValidationError(field, 'Content must be a Tiptap JSON document.');
  }

  let serialized: string | undefined;

  try {
    serialized = JSON.stringify(input);
  } catch {
    throw fieldValidationError(field, 'Content must be valid JSON.');
  }

  if (
    serialized === undefined ||
    Buffer.byteLength(serialized, 'utf8') > noteRules.contentMaxBytes
  ) {
    throw fieldValidationError(
      field,
      `Content must be at most ${Math.round(noteRules.contentMaxBytes / 1024)} KB.`,
    );
  }

  rejectUnknownKeys(input, documentKeys, 'The rich-text document', field);

  if (input.type !== 'doc') {
    throw fieldValidationError(field, 'Content must be a Tiptap document with type "doc".');
  }

  const state: ValidationState = { field, nodeCount: 0, textLength: 0 };

  if (input.content !== undefined) {
    if (!Array.isArray(input.content)) {
      throw fieldValidationError(field, 'Document content must be an array of nodes.');
    }

    for (const node of input.content) {
      validateNode(node, 1, state);
    }
  }

  return input as unknown as TiptapDocument;
}
