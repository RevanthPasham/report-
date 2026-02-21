import { Router } from 'express';
import { createComplaint, getMyComplaints, getComplaintById } from '../controllers/complaintController';
import { authenticate, requireStudent } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(requireStudent);

router.post('/', createComplaint);
router.get('/my', getMyComplaints);
router.get('/:id', getComplaintById);

export default router;
