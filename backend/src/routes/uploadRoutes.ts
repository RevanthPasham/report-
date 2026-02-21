import { Router } from 'express';
import { uploadFile, uploadMiddleware } from '../controllers/uploadController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.post('/', uploadMiddleware, uploadFile);

export default router;
