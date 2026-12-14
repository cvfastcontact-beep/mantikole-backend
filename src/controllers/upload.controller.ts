import { Request, Response } from 'express';
import { uploadMediaFile } from '../services/storage.service';

const ALLOWED_FOLDERS = new Set(['cms', 'articles', 'staff', 'wisata', 'media']);

export async function handleUploadMedia(req: Request, res: Response) {
  try {
    const file = (req as any).file;
    if (!file) {
      return res.status(400).json({ success: false, message: 'Tidak ada berkas file yang diunggah.' });
    }

    const rawFolder = typeof req.body.folder === 'string' ? req.body.folder.trim().toLowerCase() : 'cms';
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'cms';
    const result = await uploadMediaFile(file.buffer, file.originalname, file.mimetype, folder);

    return res.status(201).json({
      success: true,
      message: 'Berkas media berhasil diunggah ke Neon Object Storage.',
      data: result,
    });
  } catch (err: any) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Terjadi kesalahan saat mengunggah berkas.',
    });
  }
}
