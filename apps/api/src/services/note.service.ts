import { notesExport } from '../config/notes.js';
import {
  noteRepository,
  TagOwnershipError,
  type NoteRecord,
  type NoteRepository,
} from '../repositories/note.repository.js';
import type {
  ImportSummary,
  NoteDto,
  NoteExportNoteDto,
  NotesExportResponse,
} from '../types/api.js';
import type { TiptapDocument } from '../types/note.js';
import { notFoundError } from '../utils/http-errors.js';
import type { ImportNotesInput } from '../validators/import.validator.js';
import type {
  CreateNoteInput,
  NoteListQuery,
  NoteTagsInput,
  UpdateNoteInput,
} from '../validators/note.validator.js';

export interface NoteService {
  create(userId: string, input: CreateNoteInput): Promise<NoteDto>;
  list(userId: string, query?: NoteListQuery): Promise<NoteDto[]>;
  get(userId: string, noteId: string): Promise<NoteDto>;
  update(userId: string, noteId: string, input: UpdateNoteInput): Promise<NoteDto>;
  remove(userId: string, noteId: string): Promise<void>;
  setTags(userId: string, noteId: string, input: NoteTagsInput): Promise<NoteDto>;
  removeTag(userId: string, noteId: string, tagId: string): Promise<void>;
  exportNotes(userId: string): Promise<NotesExportResponse>;
  importNotes(userId: string, input: ImportNotesInput): Promise<ImportSummary>;
}

function requireNote(note: NoteRecord | null): NoteRecord {
  if (note === null) {
    throw notFoundError();
  }

  return note;
}

function toNoteDto(note: NoteRecord): NoteDto {
  return {
    id: note.id,
    title: note.title,
    content: note.content as unknown as TiptapDocument,
    isPinned: note.isPinned,
    isArchived: note.isArchived,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
    tags: note.tags.map((tag) => ({ id: tag.id, name: tag.name })),
  };
}

function toExportNoteDto(note: NoteRecord): NoteExportNoteDto {
  return {
    title: note.title,
    content: note.content as unknown as TiptapDocument,
    isPinned: note.isPinned,
    isArchived: note.isArchived,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
    tags: note.tags.map((tag) => tag.name),
  };
}

export function createNoteService(notes: NoteRepository = noteRepository): NoteService {
  return {
    async create(userId, input) {
      const note = await notes.create(userId, input);

      return toNoteDto(note);
    },

    async list(userId, query = {}) {
      const records = await notes.listByUser(userId, query);

      return records.map(toNoteDto);
    },

    async get(userId, noteId) {
      const note = requireNote(await notes.findByIdForUser(userId, noteId));

      return toNoteDto(note);
    },

    async update(userId, noteId, input) {
      const note = requireNote(await notes.updateForUser(userId, noteId, input));

      return toNoteDto(note);
    },

    async remove(userId, noteId) {
      const deleted = await notes.deleteForUser(userId, noteId);

      if (!deleted) {
        throw notFoundError();
      }
    },

    async setTags(userId, noteId, input) {
      try {
        const note = requireNote(
          await notes.setTagsForUser(userId, noteId, input.tagIds),
        );

        return toNoteDto(note);
      } catch (error) {
        if (error instanceof TagOwnershipError) {
          throw notFoundError();
        }

        throw error;
      }
    },

    async removeTag(userId, noteId, tagId) {
      const removed = await notes.removeTagForUser(userId, noteId, tagId);

      if (!removed) {
        throw notFoundError();
      }
    },

    async exportNotes(userId) {
      const records = await notes.listByUser(userId);

      return {
        format: notesExport.format,
        version: notesExport.version,
        exportedAt: new Date().toISOString(),
        notes: records.map(toExportNoteDto),
      };
    },

    async importNotes(userId, input) {
      return notes.importNotes(userId, input);
    },
  };
}

export const noteService = createNoteService();
