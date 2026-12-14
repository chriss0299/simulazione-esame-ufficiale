import { Router } from 'express';
import * as coursesController from './courses.controller.js';
import { authenticate, requireRole } from '../../core/middlewares/auth.js';

const router = Router();

router.use(authenticate, requireRole('docente'));

router.get('/', coursesController.list);
router.get('/:id', coursesController.get);
router.post('/', coursesController.create);
router.put('/:id', coursesController.update);
router.delete('/:id', coursesController.remove);
router.put('/:id/disattiva', coursesController.deactivate);
router.put('/:id/attiva', coursesController.activate);

export default router;
