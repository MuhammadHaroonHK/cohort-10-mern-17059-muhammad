import {
  DuplicateTagNameError,
  tagRepository,
  type TagRecord,
  type TagRepository,
} from '../repositories/tag.repository.js';
import type { TagDto } from '../types/api.js';
import { AppError } from '../utils/app-error.js';
import { notFoundError } from '../utils/http-errors.js';
import { normalizeTagName } from '../utils/tag-name.js';
import type { TagInput } from '../validators/tag.validator.js';

export interface TagService {
  create(userId: string, input: TagInput): Promise<TagDto>;
  list(userId: string): Promise<TagDto[]>;
  rename(userId: string, tagId: string, input: TagInput): Promise<TagDto>;
  remove(userId: string, tagId: string): Promise<void>;
}

function duplicateTagNameError(): AppError {
  return new AppError(409, 'TAG_ALREADY_EXISTS', 'A tag with that name already exists.');
}

function toTagDto(tag: TagRecord): TagDto {
  return {
    id: tag.id,
    name: tag.name,
    createdAt: tag.createdAt.toISOString(),
  };
}

function toTagWriteInput(input: TagInput): { name: string; normalizedName: string } {
  return {
    name: input.name,
    normalizedName: normalizeTagName(input.name),
  };
}

async function handleTagNameConflict<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof DuplicateTagNameError) {
      throw duplicateTagNameError();
    }

    throw error;
  }
}

export function createTagService(tags: TagRepository = tagRepository): TagService {
  return {
    async create(userId, input) {
      const tag = await handleTagNameConflict(() =>
        tags.create(userId, toTagWriteInput(input)),
      );

      return toTagDto(tag);
    },

    async list(userId) {
      const records = await tags.listByUser(userId);

      return records.map(toTagDto);
    },

    async rename(userId, tagId, input) {
      const tag = await handleTagNameConflict(() =>
        tags.renameForUser(userId, tagId, toTagWriteInput(input)),
      );

      if (tag === null) {
        throw notFoundError();
      }

      return toTagDto(tag);
    },

    async remove(userId, tagId) {
      const deleted = await tags.deleteForUser(userId, tagId);

      if (!deleted) {
        throw notFoundError();
      }
    },
  };
}

export const tagService = createTagService();
