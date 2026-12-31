import { z } from 'zod';
import { noteRules } from '../config/notes.js';
import { tagRules } from '../config/tags.js';
import type { TiptapDocument } from '../types/note.js';
import { parseNoteContent } from './note-content.validator.js';
import { parseBody, parseUuidId } from './parse-body.js';

export { parseNoteContent };

export const noteTitleSchema = z
  .string({ error: 'Title is required.' })
  .trim()
  .min(1, 'Title is required.')
  .max(
    noteRules.titleMaxLength,
    `Title must be at most ${noteRules.titleMaxLength} characters.`,
  );

export const noteContentSchema = z
  .unknown()
  .refine((value) => value !== undefined, { error: 'Content is required.' });

const createNoteSchema = z
  .object({
    title: noteTitleSchema,
    content: noteContentSchema,
  })
  .strict();

const updateNoteSchema = z
  .object({
    title: noteTitleSchema.optional(),
    content: noteContentSchema.optional(),
    isPinned: z.boolean({ error: 'isPinned must be a boolean.' }).optional(),
    isArchived: z.boolean({ error: 'isArchived must be a boolean.' }).optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.title !== undefined ||
      value.content !== undefined ||
      value.isPinned !== undefined ||
      value.isArchived !== undefined,
    {
      error: 'Provide at least one of title, content, isPinned, or isArchived.',
    },
  );

const booleanQuerySchema = z
  .enum(['true', 'false'], { error: 'Enter true or false.' })
  .transform((value) => value === 'true');

const noteListQuerySchema = z
  .object({
    search: z
      .string({ error: 'Search must be a string.' })
      .trim()
      .max(
        noteRules.searchMaxLength,
        `Search must be at most ${noteRules.searchMaxLength} characters.`,
      )
      .optional(),
    tagId: z.uuid({ error: 'Enter a valid tag ID.' }).optional(),
    isPinned: booleanQuerySchema.optional(),
    isArchived: booleanQuerySchema.optional(),
  })
  .strict();

const noteTagsSchema = z
  .object({
    tagIds: z
      .array(z.uuid({ error: 'Enter valid tag IDs.' }), {
        error: 'tagIds must be an array.',
      })
      .max(tagRules.maxPerNote, `A note can have at most ${tagRules.maxPerNote} tags.`),
  })
  .strict();

export interface CreateNoteInput {
  title: string;
  content: TiptapDocument;
}

export interface UpdateNoteInput {
  title?: string;
  content?: TiptapDocument;
  isPinned?: boolean;
  isArchived?: boolean;
}

export interface NoteListQuery {
  search?: string;
  tagId?: string;
  isPinned?: boolean;
  isArchived?: boolean;
}

export interface NoteTagsInput {
  tagIds: string[];
}

export function parseCreateNoteInput(input: unknown): CreateNoteInput {
  const body = parseBody(createNoteSchema, input);

  return {
    title: body.title,
    content: parseNoteContent(body.content),
  };
}

export function parseUpdateNoteInput(input: unknown): UpdateNoteInput {
  const body = parseBody(updateNoteSchema, input);
  const result: UpdateNoteInput = {};

  if (body.title !== undefined) {
    result.title = body.title;
  }

  if (body.content !== undefined) {
    result.content = parseNoteContent(body.content);
  }

  if (body.isPinned !== undefined) {
    result.isPinned = body.isPinned;
  }

  if (body.isArchived !== undefined) {
    result.isArchived = body.isArchived;
  }

  return result;
}

export function parseNoteListQuery(input: unknown): NoteListQuery {
  const query = parseBody(noteListQuerySchema, input);
  const result: NoteListQuery = {};

  if (query.search !== undefined && query.search.length > 0) {
    result.search = query.search;
  }

  if (query.tagId !== undefined) {
    result.tagId = query.tagId;
  }

  if (query.isPinned !== undefined) {
    result.isPinned = query.isPinned;
  }

  if (query.isArchived !== undefined) {
    result.isArchived = query.isArchived;
  }

  return result;
}

export function parseNoteTagsInput(input: unknown): NoteTagsInput {
  const body = parseBody(noteTagsSchema, input);

  return { tagIds: [...new Set(body.tagIds)] };
}

export function parseNoteId(input: unknown): string {
  return parseUuidId(input, 'note');
}
