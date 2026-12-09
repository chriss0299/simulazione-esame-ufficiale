import { Router } from 'express';
import usersRoutes from './usersRoutes.js';
import categoriesRoutes from './categoriesRoutes.js';
import coursesRoutes from './coursesRoutes.js';
import assignmentsRoutes from './assignmentsRoutes.js';
import statisticsRoutes from './statisticsRoutes.js';

const router = Router();

router.use('/utenti', usersRoutes);
router.use('/categorie', categoriesRoutes);
router.use('/corsi', coursesRoutes);
router.use('/assegnazioni-corsi', assignmentsRoutes);
router.use('/statistiche', statisticsRoutes);

export default router;
