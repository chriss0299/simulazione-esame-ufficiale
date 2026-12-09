import { Router } from 'express';
import * as categoriesController from '../controllers/categoriesController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.get('/', authenticate, categoriesController.list);

export default router;
