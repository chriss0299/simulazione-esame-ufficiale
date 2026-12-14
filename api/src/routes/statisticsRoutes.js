import { Router } from 'express';
import * as statisticsController from '../controllers/statisticsController.js';
import { authenticate, teacherOnly } from '../middlewares/auth.js';

const router = Router();

router.get('/academy', authenticate, teacherOnly, statisticsController.academy);

export default router;
