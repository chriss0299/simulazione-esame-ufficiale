import { Router } from 'express';
import * as usersController from '../controllers/usersController.js';
import { authenticate, teacherOnly } from '../middlewares/auth.js';

const router = Router();

router.post('/register', usersController.register);
router.post('/login', usersController.login);
router.get('/me', authenticate, usersController.profile);
router.get('/', authenticate, teacherOnly, usersController.listStudents);
router.delete('/:id', authenticate, teacherOnly, usersController.removeStudent);

export default router;
