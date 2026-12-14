import { Router } from 'express';
import * as usersController from './users.controller.js';
import { authenticate, requireRole } from '../../core/middlewares/auth.js';

const router = Router();

router.post('/register', usersController.register);
router.post('/login', usersController.login);
router.get('/me', authenticate, usersController.profile);
router.get('/', authenticate, requireRole('docente'), usersController.listStudents);
router.delete('/:id', authenticate, requireRole('docente'), usersController.removeStudent);

export default router;
