import { Router } from 'express';
import { handleAiChat } from '../controllers/ai.controller';
import { validateBody } from '../middlewares/validate.middleware';
import { aiChatSchema } from '../validations/ai.schema';

const router = Router();

router.post('/chat', validateBody(aiChatSchema), handleAiChat);

export default router;
