/**
 * POST /api/admin/upload-image
 * Accepts a single image file (multipart/form-data field: "file").
 * Saves to /shared-storage/public/assets/uploads/products/
 * Returns: { url: "/airo-assets/uploads/products/filename.jpg" }
 */
import type { Request, Response } from 'express';
import { auth } from '../../../../lib/auth/auth.js';
import { randomUUID } from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import multer from 'multer';

const STAFF_ROLES = ['store_keeper', 'manager', 'super_admin'];
const UPLOAD_DIR  = '/shared-storage/public/assets/uploads/products';

// Configure multer to store in memory - accepts both 'file' and 'image' field names
const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
}).fields([
  { name: 'file', maxCount: 1 },
  { name: 'image', maxCount: 1 },
]);

export default async function handler(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({ headers: req.headers as unknown as Headers });
    if (!session?.user) return res.status(401).json({ error: 'Unauthorized' });
    const me = session.user as { role?: string };
    if (!STAFF_ROLES.includes(me.role ?? '')) return res.status(403).json({ error: 'Forbidden' });

    // Run multer middleware
    await new Promise<void>((resolve, reject) => {
      upload(req, res, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Get file from either 'file' or 'image' field
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    const file = files?.file?.[0] || files?.image?.[0];
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    // Ensure upload directory exists
    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    // Generate unique filename preserving extension
    const ext      = path.extname(file.originalname).toLowerCase() || '.jpg';
    const filename = `${randomUUID()}${ext}`;
    const filePath = path.join(UPLOAD_DIR, filename);

    await fs.writeFile(filePath, file.buffer);

    const url = `/airo-assets/uploads/products/${filename}`;
    return res.status(201).json({ url });
  } catch (error) {
    console.error('[admin/upload-image POST]', error);
    return res.status(500).json({ error: 'Upload failed', detail: String(error) });
  }
}
