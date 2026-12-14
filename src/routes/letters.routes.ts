import { Router } from 'express';
import {
  handleGetLetterTemplates,
  handleCreateLetterRequest,
  handleTrackLetter,
  handleGetAdminLetterRequests,
  handleGetAdminLetterRequestById,
  handleUpdateLetterStatus,
  handleDeleteLetterRequest,
} from '../controllers/letters.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createLetterRequestSchema, updateLetterStatusSchema } from '../validations/letter.schema';

const router = Router();

// Public routes
router.get('/templates', handleGetLetterTemplates);
router.post('/request', validateBody(createLetterRequestSchema), handleCreateLetterRequest);
router.get('/track/:ticket_number', handleTrackLetter);

// Admin-protected routes
router.get('/requests', requireAuth, handleGetAdminLetterRequests);
router.get('/requests/:id', requireAuth, handleGetAdminLetterRequestById);
router.patch('/requests/:id/status', requireAuth, validateBody(updateLetterStatusSchema), handleUpdateLetterStatus);
router.patch('/request/:id/status', requireAuth, validateBody(updateLetterStatusSchema), handleUpdateLetterStatus);
router.delete('/requests/:id', requireAuth, handleDeleteLetterRequest);

export default router;
