import { Router } from 'express';
import * as categoriesController from './categories.controller.js';
import { authenticate } from '../../core/middlewares/auth.js';

const router = Router();

router.get('/', authenticate, categoriesController.list);

export default router;
