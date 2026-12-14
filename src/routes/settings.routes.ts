import { Router } from 'express';
import { handleGetSettings, handleUpdateSettings } from '../controllers/settings.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import { updateSettingsSchema } from '../validations/settings.schema';

const router = Router();

router.get('/', handleGetSettings);
router.put('/', requireAuth, validateBody(updateSettingsSchema), handleUpdateSettings);

export default router;
