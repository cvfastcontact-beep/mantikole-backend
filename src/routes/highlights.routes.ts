import { Router } from 'express';
import {
  handleGetHighlights,
  handleGetHighlightDetail,
  handleCreateHighlight,
  handleUpdateHighlight,
  handleDeleteHighlight,
} from '../controllers/highlights.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createHighlightSchema, updateHighlightSchema } from '../validations/highlight.schema';

const router = Router();

// Public routes
router.get('/', handleGetHighlights);
router.get('/:slug', handleGetHighlightDetail);

// Admin routes
router.post('/', requireAuth, validateBody(createHighlightSchema), handleCreateHighlight);
router.put('/:id', requireAuth, validateBody(updateHighlightSchema), handleUpdateHighlight);
router.delete('/:id', requireAuth, handleDeleteHighlight);

export default router;
