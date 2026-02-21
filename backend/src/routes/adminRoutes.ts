import { Router } from 'express';
import { getAllComplaints, getComplaintById, updateComplaintStatus, updateComplaintRemark } from '../controllers/adminController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/complaints', getAllComplaints);
router.get('/complaints/:id', getComplaintById);
router.patch('/complaints/:id/status', updateComplaintStatus);
router.patch('/complaints/:id/remark', updateComplaintRemark);

export default router;
