import { Router } from 'express';
import * as assignmentsController from './assignments.controller.js';
import { authenticate, requireRole } from '../../core/middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', assignmentsController.list);
router.get('/:id', assignmentsController.get);
router.post('/', requireRole('docente'), assignmentsController.create);
router.put('/:id', requireRole('docente'), assignmentsController.update);
router.delete('/:id', requireRole('docente'), assignmentsController.remove);
router.put('/:id/completa', requireRole('studente'), assignmentsController.complete);
router.put('/:id/annulla', requireRole('docente'), assignmentsController.cancel);

export default router;
