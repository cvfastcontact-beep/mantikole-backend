import { Router } from 'express';
import { handleLogin, handleGetMe } from '../controllers/auth.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { loginSchema } from '../validations/auth.schema';

const router = Router();

// POST /api/v1/auth/login
router.post('/login', validateBody(loginSchema), handleLogin);

// GET /api/v1/auth/me
router.get('/me', requireAuth, handleGetMe);

export default router;
