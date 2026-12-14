import { Router } from 'express';
import multer from 'multer';
import { handleUploadMedia } from '../controllers/upload.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb({
        status: 400,
        message: 'Format berkas harus berupa gambar (JPG, PNG, WebP, GIF, AVIF).',
      } as any);
    }
  },
});

const router = Router();

// POST /api/v1/upload (Admin-protected)
router.post('/', requireAuth, upload.single('file'), handleUploadMedia);

export default router;
