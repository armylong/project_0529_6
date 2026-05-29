import { Router } from 'express';
import { AuditController } from '../controllers/AuditController';

const router = Router();

router.get('/timeline', AuditController.timeline);
router.get('/recent', AuditController.recent);
router.get('/stats', AuditController.stats);
router.get('/batch/:batchNo', AuditController.batchAudits);
router.get('/org/:orgSlug', AuditController.orgAudits);

export default router;
