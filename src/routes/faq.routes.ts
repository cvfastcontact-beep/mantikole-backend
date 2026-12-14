import { Router } from 'express';
import { handleGetFaqs, handleCreateFaq, handleUpdateFaq, handleDeleteFaq } from '../controllers/faq.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { createFaqSchema, updateFaqSchema } from '../validations/faq.schema';

const router = Router();

router.get('/', handleGetFaqs);
router.post('/', requireAuth, validateBody(createFaqSchema), handleCreateFaq);
router.put('/:id', requireAuth, validateBody(updateFaqSchema), handleUpdateFaq);
router.delete('/:id', requireAuth, handleDeleteFaq);

export default router;
