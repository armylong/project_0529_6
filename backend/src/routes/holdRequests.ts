import { Router } from 'express';
import { HoldRequestController } from '../controllers/HoldRequestController';

const router = Router();

router.get('/', HoldRequestController.list);
router.get('/:id', HoldRequestController.detail);
router.get('/org/:orgSlug', HoldRequestController.getByOrg);
router.post('/', HoldRequestController.create);
router.post('/:id/approve', HoldRequestController.approve);
router.post('/:id/reject', HoldRequestController.reject);
router.delete('/:id', HoldRequestController.delete);

export default router;
