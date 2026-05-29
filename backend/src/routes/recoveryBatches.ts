import { Router } from 'express';
import { RecoveryBatchController } from '../controllers/RecoveryBatchController';

const router = Router();

router.get('/', RecoveryBatchController.list);
router.get('/:batchNo', RecoveryBatchController.detail);
router.get('/:batchNo/summary', RecoveryBatchController.summary);
router.post('/', RecoveryBatchController.create);
router.put('/:batchNo', RecoveryBatchController.update);
router.post('/:batchNo/add-org', RecoveryBatchController.addOrg);
router.delete('/:batchNo/orgs/:orgSlug', RecoveryBatchController.removeOrg);
router.post('/:batchNo/execute', RecoveryBatchController.execute);
router.post('/:batchNo/cancel', RecoveryBatchController.cancel);
router.post('/:batchNo/recalculate', RecoveryBatchController.recalculate);
router.delete('/:batchNo', RecoveryBatchController.delete);

export default router;
