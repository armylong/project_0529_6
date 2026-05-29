import { Router } from 'express';
import { TrialOrgController } from '../controllers/TrialOrgController';

const router = Router();

router.get('/', TrialOrgController.list);
router.get('/calendar', TrialOrgController.calendar);
router.get('/impact-stats', TrialOrgController.impactStats);
router.get('/:orgSlug', TrialOrgController.detail);
router.post('/', TrialOrgController.create);
router.put('/:orgSlug', TrialOrgController.update);
router.delete('/:orgSlug', TrialOrgController.delete);

export default router;
