import { Router } from 'express';
import * as statisticsController from './statistics.controller.js';
import { authenticate, requireRole } from '../../core/middlewares/auth.js';

const router = Router();

router.get('/academy', authenticate, requireRole('docente'), statisticsController.academy);

export default router;
