import { Router } from 'express';
import usersRoutes from './modules/users/users.routes.js';
import categoriesRoutes from './modules/categories/categories.routes.js';
import coursesRoutes from './modules/courses/courses.routes.js';
import assignmentsRoutes from './modules/assignments/assignments.routes.js';
import statisticsRoutes from './modules/statistics/statistics.routes.js';
import { dbErrors as usersDbErrors } from './modules/users/users.validation.js';
import { dbErrors as coursesDbErrors } from './modules/courses/courses.validation.js';
import { dbErrors as assignmentsDbErrors } from './modules/assignments/assignments.validation.js';

const router = Router();

router.use('/utenti', usersRoutes);
router.use('/categorie', categoriesRoutes);
router.use('/corsi', coursesRoutes);
router.use('/assegnazioni-corsi', assignmentsRoutes);
router.use('/statistiche', statisticsRoutes);

export const dbErrors = [usersDbErrors, coursesDbErrors, assignmentsDbErrors];

export default router;
