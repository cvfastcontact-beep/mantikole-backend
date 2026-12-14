import { Router } from 'express';
import { handleGetDashboardStats } from '../controllers/admin.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

router.get('/dashboard-stats', requireAuth, handleGetDashboardStats);

export default router;
