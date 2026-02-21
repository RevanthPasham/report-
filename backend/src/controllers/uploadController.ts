import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { uploadImage } from '../services/cloudinaryService';
import multer from 'multer';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export const uploadMiddleware = upload.single('image');

export async function uploadFile(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    let imageUrl: string;
    try {
      imageUrl = await uploadImage(req.file.buffer);
    } catch (cloudinaryError: any) {
      if (cloudinaryError?.message?.includes('Cloudinary is not configured')) {
        imageUrl = 'https://placehold.co/600x400?text=Image+uploaded+(set+Cloudinary+for+real+storage)';
        console.warn('Cloudinary not configured: using placeholder. Set CLOUDINARY_* in .env for real uploads.');
      } else {
        throw cloudinaryError;
      }
    }
    res.json({ image_url: imageUrl });
  } catch (error: any) {
    console.error('Upload error:', error);
    let message = error?.message || 'Failed to upload image';
    if (message.includes('Invalid cloud_name') || message.includes('invalid cloud name')) {
      message =
        'Invalid Cloudinary cloud name. In .env set CLOUDINARY_CLOUD_NAME to your cloud name from Cloudinary Dashboard (e.g. dxxxxxx), not a folder name like "report_photos".';
    } else if (error?.message?.includes('Cloudinary')) {
      message = error.message;
    }
    res.status(500).json({ error: message });
  }
}
