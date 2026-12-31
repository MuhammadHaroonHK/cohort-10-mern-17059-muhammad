import { Router } from 'express';
import {
  createCreateTagController,
  createDeleteTagController,
  createListTagsController,
  createRenameTagController,
} from '../controllers/tag.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { noStore } from '../middleware/no-store.js';
import { tagService, type TagService } from '../services/tag.service.js';

export interface TagRouterOptions {
  tagService?: TagService;
}

export function createTagRouter(options: TagRouterOptions = {}): Router {
  const router = Router();
  const service = options.tagService ?? tagService;

  router.use(authenticate);

  router.use(noStore);

  router.post('/', createCreateTagController(service));
  router.get('/', createListTagsController(service));
  router.patch('/:id', createRenameTagController(service));
  router.delete('/:id', createDeleteTagController(service));

  return router;
}

export const tagRouter = createTagRouter();
