import { Router } from 'express';
import trialOrgsRouter from './trialOrgs';
import recoveryBatchesRouter from './recoveryBatches';
import holdRequestsRouter from './holdRequests';
import auditsRouter from './audits';
import statsRouter from './stats';

const router = Router();

router.use('/trial-orgs', trialOrgsRouter);
router.use('/recovery-batches', recoveryBatchesRouter);
router.use('/hold-requests', holdRequestsRouter);
router.use('/audits', auditsRouter);
router.use('/stats', statsRouter);

export default router;
