import { Router } from 'express';
import * as assignmentsController from '../controllers/assignmentsController.js';
import { authenticate, teacherOnly, studentOnly } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', assignmentsController.list);
router.get('/:id', assignmentsController.get);
router.post('/', teacherOnly, assignmentsController.create);
router.put('/:id', teacherOnly, assignmentsController.update);
router.delete('/:id', teacherOnly, assignmentsController.remove);
router.put('/:id/completa', studentOnly, assignmentsController.complete);
router.put('/:id/annulla', teacherOnly, assignmentsController.cancel);

export default router;
