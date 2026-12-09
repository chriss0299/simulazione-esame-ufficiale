import { Router } from 'express';
import * as statisticsController from '../controllers/statisticsController.js';
import { authenticate, docenteOnly } from '../middlewares/auth.js';

const router = Router();

router.get('/academy', authenticate, docenteOnly, statisticsController.academy);

export default router;
