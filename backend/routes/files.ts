import express from 'express';
import multer from 'multer';
import { Pool } from 'pg';
import { FileUploadService } from '../services/fileUploadService';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
});

export function createFilesRouter(pool: Pool) {
  const fileUploadService = new FileUploadService(pool);

  // Initialize upload directories
  fileUploadService.initialize().catch(console.error);

  /**
   * POST /api/files/upload
   * Upload a file
   */
  router.post('/upload', authenticateToken, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file provided' });
      }

      const userId = (req as any).user?.id;
      const category = (req.body.category as 'signature' | 'photo' | 'document') || 'document';
      const metadata = req.body.metadata ? JSON.parse(req.body.metadata) : {};

      const uploadedFile = await fileUploadService.uploadFile({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size
      }, userId, category, metadata);

      res.json(uploadedFile);
    } catch (error: any) {
      console.error('Error uploading file:', error);
      res.status(500).json({ error: error.message || 'Failed to upload file' });
    }
  });

  /**
   * POST /api/files/signature
   * Upload signature (base64 data URL)
   */
  router.post('/signature', authenticateToken, async (req, res) => {
    try {
      const { dataUrl, packageId } = req.body;

      if (!dataUrl || !packageId) {
        return res.status(400).json({ error: 'Data URL and package ID are required' });
      }

      const userId = (req as any).user?.id;

      const uploadedFile = await fileUploadService.uploadSignature(dataUrl, userId, packageId);

      res.json(uploadedFile);
    } catch (error: any) {
      console.error('Error uploading signature:', error);
      res.status(500).json({ error: error.message || 'Failed to upload signature' });
    }
  });

  /**
   * POST /api/files/delivery-photo
   * Upload delivery photo
   */
  router.post('/delivery-photo', authenticateToken, upload.single('photo'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No photo provided' });
      }

      const { packageId, lat, lng } = req.body;

      if (!packageId) {
        return res.status(400).json({ error: 'Package ID is required' });
      }

      const userId = (req as any).user?.id;
      const location = lat && lng ? { lat: parseFloat(lat), lng: parseFloat(lng) } : undefined;

      const uploadedFile = await fileUploadService.uploadDeliveryPhoto({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size
      }, userId, packageId, location);

      res.json(uploadedFile);
    } catch (error: any) {
      console.error('Error uploading delivery photo:', error);
      res.status(500).json({ error: error.message || 'Failed to upload delivery photo' });
    }
  });

  /**
   * GET /api/files/:fileId
   * Get file metadata
   */
  router.get('/:fileId', authenticateToken, async (req, res) => {
    try {
      const { fileId } = req.params;

      const file = await fileUploadService.getFile(fileId);

      if (!file) {
        return res.status(404).json({ error: 'File not found' });
      }

      res.json(file);
    } catch (error) {
      console.error('Error fetching file:', error);
      res.status(500).json({ error: 'Failed to fetch file' });
    }
  });

  /**
   * GET /api/files/:fileId/download
   * Download file
   */
  router.get('/:fileId/download', authenticateToken, async (req, res) => {
    try {
      const { fileId } = req.params;

      const file = await fileUploadService.getFile(fileId);

      if (!file) {
        return res.status(404).json({ error: 'File not found' });
      }

      const buffer = await fileUploadService.getFileBuffer(fileId);

      if (!buffer) {
        return res.status(404).json({ error: 'File content not found' });
      }

      res.setHeader('Content-Type', file.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
      res.send(buffer);
    } catch (error) {
      console.error('Error downloading file:', error);
      res.status(500).json({ error: 'Failed to download file' });
    }
  });

  /**
   * GET /api/files/package/:packageId
   * Get all files for a package
   */
  router.get('/package/:packageId', authenticateToken, async (req, res) => {
    try {
      const { packageId } = req.params;

      const files = await fileUploadService.getFilesByPackage(packageId);

      res.json(files);
    } catch (error) {
      console.error('Error fetching package files:', error);
      res.status(500).json({ error: 'Failed to fetch package files' });
    }
  });

  /**
   * DELETE /api/files/:fileId
   * Delete file
   */
  router.delete('/:fileId', authenticateToken, async (req, res) => {
    try {
      const { fileId } = req.params;

      const success = await fileUploadService.deleteFile(fileId);

      if (!success) {
        return res.status(404).json({ error: 'File not found or could not be deleted' });
      }

      res.json({ success: true, message: 'File deleted successfully' });
    } catch (error) {
      console.error('Error deleting file:', error);
      res.status(500).json({ error: 'Failed to delete file' });
    }
  });

  /**
   * GET /api/files/stats
   * Get storage statistics
   */
  router.get('/stats', authenticateToken, async (req, res) => {
    try {
      const stats = await fileUploadService.getStorageStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching storage stats:', error);
      res.status(500).json({ error: 'Failed to fetch storage stats' });
    }
  });

  return router;
}

export default createFilesRouter;

