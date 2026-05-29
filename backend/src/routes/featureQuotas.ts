import { Router } from 'express';
import { FeatureQuotaController } from '../controllers/FeatureQuotaController';

const router = Router();

router.get('/org/:orgSlug', FeatureQuotaController.getByOrg);
router.post('/org/:orgSlug/feature/:featureKey/freeze', FeatureQuotaController.freeze);
router.post('/org/:orgSlug/feature/:featureKey/recover', FeatureQuotaController.recover);

export default router;
