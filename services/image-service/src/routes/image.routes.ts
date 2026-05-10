import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { uploadImage, getUserImages, deleteImage } from '../controllers/image.controller';
import { authMiddleware } from '../../../../shared/middlewares/auth';

const router = Router();

// setup multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

// upload image route
router.post('/upload', authMiddleware, upload.single('image'), uploadImage);

// get user images history
router.get('/', authMiddleware, getUserImages);
router.get('/history/:userId', authMiddleware, getUserImages);

// delete image
router.delete('/:id', authMiddleware, deleteImage);

export default router;
