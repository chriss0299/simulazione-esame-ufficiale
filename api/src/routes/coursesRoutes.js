import { Router } from 'express';
import * as coursesController from '../controllers/coursesController.js';
import { authenticate, teacherOnly } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate, teacherOnly);

router.get('/', coursesController.list);
router.get('/:id', coursesController.get);
router.post('/', coursesController.create);
router.put('/:id', coursesController.update);
router.delete('/:id', coursesController.remove);
router.put('/:id/disattiva', coursesController.deactivate);
router.put('/:id/attiva', coursesController.activate);

export default router;
