import { z } from 'zod';
import { tagRules } from '../config/tags.js';
import { parseBody, parseUuidId } from './parse-body.js';

const controlCharacterPattern = /[\u0000-\u001f\u007f]/;

export const tagNameSchema = z
  .string({ error: 'Tag name is required.' })
  .trim()
  .min(1, 'Tag name is required.')
  .max(tagRules.nameMaxLength, `Tag name must be at most ${tagRules.nameMaxLength} characters.`)
  .refine((value) => !controlCharacterPattern.test(value), {
    message: 'Tag name contains unsupported characters.',
  });

const tagBodySchema = z
  .object({
    name: tagNameSchema,
  })
  .strict();

export interface TagInput {
  name: string;
}

export function parseCreateTagInput(input: unknown): TagInput {
  return parseBody(tagBodySchema, input);
}

export function parseRenameTagInput(input: unknown): TagInput {
  return parseBody(tagBodySchema, input);
}

export function parseTagId(input: unknown): string {
  return parseUuidId(input, 'tag');
}
