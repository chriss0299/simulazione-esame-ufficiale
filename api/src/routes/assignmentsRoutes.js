import { Router } from 'express';
import * as assignmentsController from '../controllers/assignmentsController.js';
import { authenticate, docenteOnly, studenteOnly } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', assignmentsController.list);
router.get('/:id', assignmentsController.get);
router.post('/', docenteOnly, assignmentsController.create);
router.put('/:id', docenteOnly, assignmentsController.update);
router.delete('/:id', docenteOnly, assignmentsController.remove);
router.put('/:id/completa', studenteOnly, assignmentsController.complete);
router.put('/:id/annulla', docenteOnly, assignmentsController.cancel);

export default router;
