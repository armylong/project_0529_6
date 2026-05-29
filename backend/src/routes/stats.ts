import { Router } from 'express';
import { StatsController } from '../controllers/StatsController';

const router = Router();

router.get('/overall', StatsController.getOverallStats);
router.get('/quota', StatsController.getQuotaStats);
router.get('/by-potential', StatsController.getOrgStatsByPotential);

export default router;
