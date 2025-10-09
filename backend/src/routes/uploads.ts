import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { requirePermission } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadType = req.params.type || 'general';
    const typeDir = path.join(uploadsDir, uploadType);
    
    if (!fs.existsSync(typeDir)) {
      fs.mkdirSync(typeDir, { recursive: true });
    }
    
    cb(null, typeDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + extension);
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  // Define allowed file types
  const allowedTypes = {
    signatures: ['.png', '.jpg', '.jpeg', '.svg'],
    photos: ['.png', '.jpg', '.jpeg'],
    documents: ['.pdf', '.doc', '.docx', '.txt'],
    general: ['.png', '.jpg', '.jpeg', '.pdf', '.doc', '.docx', '.txt']
  };
  
  const uploadType = req.params.type || 'general';
  const extension = path.extname(file.originalname).toLowerCase();
  const allowed = allowedTypes[uploadType as keyof typeof allowedTypes] || allowedTypes.general;
  
  if (allowed.includes(extension)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${extension} not allowed for ${uploadType} uploads`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5 // Maximum 5 files per request
  }
});

// POST /api/uploads/:type - Upload files
router.post('/:type', requirePermission('uploads.write'), upload.array('files', 5), async (req, res) => {
  try {
    const { type } = req.params;
    const { packageId, deliveryId, description } = req.body;
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        error: 'No files uploaded'
      });
    }

    // Validate upload type
    const validTypes = ['signatures', 'photos', 'documents', 'general'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        error: 'Invalid upload type'
      });
    }

    // Process uploaded files
    const uploadedFiles = [];
    
    for (const file of files) {
      const fileRecord = {
        originalName: file.originalname,
        filename: file.filename,
        path: file.path,
        size: file.size,
        mimetype: file.mimetype,
        uploadType: type,
        uploadedBy: req.user?.id,
        packageId: packageId || null,
        deliveryId: deliveryId || null,
        description: description || null,
        url: `/api/uploads/files/${type}/${file.filename}`
      };

      uploadedFiles.push(fileRecord);
    }

    // Save file records to database (if you have a files table)
    // For now, just return the file information
    
    logger.info('Files uploaded', {
      type,
      fileCount: files.length,
      uploadedBy: req.user?.id,
      packageId,
      deliveryId
    });

    res.status(201).json({
      message: 'Files uploaded successfully',
      files: uploadedFiles
    });

  } catch (error) {
    logger.error('Error uploading files', error);
    
    // Clean up uploaded files on error
    if (req.files) {
      const files = req.files as Express.Multer.File[];
      files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          error: 'File too large. Maximum size is 10MB.'
        });
      }
      if (error.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({
          error: 'Too many files. Maximum is 5 files per request.'
        });
      }
    }
    
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/uploads/files/:type/:filename - Serve uploaded files
router.get('/files/:type/:filename', async (req, res) => {
  try {
    const { type, filename } = req.params;
    const filePath = path.join(uploadsDir, type, filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: 'File not found'
      });
    }

    // Get file stats
    const stats = fs.statSync(filePath);
    const fileExtension = path.extname(filename).toLowerCase();

    // Set appropriate content type
    let contentType = 'application/octet-stream';
    switch (fileExtension) {
      case '.png':
        contentType = 'image/png';
        break;
      case '.jpg':
      case '.jpeg':
        contentType = 'image/jpeg';
        break;
      case '.svg':
        contentType = 'image/svg+xml';
        break;
      case '.pdf':
        contentType = 'application/pdf';
        break;
      case '.doc':
        contentType = 'application/msword';
        break;
      case '.docx':
        contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        break;
      case '.txt':
        contentType = 'text/plain';
        break;
    }

    // Set headers
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', stats.size);
    res.setHeader('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

  } catch (error) {
    logger.error('Error serving file', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/uploads/signature - Upload delivery signature
router.post('/signature', requirePermission('deliveries.write'), upload.single('signature'), async (req, res) => {
  try {
    const { deliveryId } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        error: 'No signature file uploaded'
      });
    }

    if (!deliveryId) {
      return res.status(400).json({
        error: 'Delivery ID is required'
      });
    }

    // Verify delivery exists
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId }
    });

    if (!delivery) {
      return res.status(404).json({
        error: 'Delivery not found'
      });
    }

    // Check if user can update this delivery
    if (req.user?.role === 'DRIVER' && delivery.driverId !== req.user.id) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    const signatureUrl = `/api/uploads/files/signatures/${file.filename}`;

    // Update delivery with signature
    const updatedDelivery = await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        signature: signatureUrl,
        status: 'DELIVERED',
        deliveryDate: new Date(),
        deliveryTime: new Date()
      }
    });

    // Update package status
    await prisma.package.update({
      where: { id: delivery.packageId },
      data: { status: 'DELIVERED' }
    });

    // Create tracking event
    await prisma.trackingEvent.create({
      data: {
        packageId: delivery.packageId,
        status: 'DELIVERED',
        description: 'Package delivered with signature'
      }
    });

    logger.info('Signature uploaded and delivery completed', {
      deliveryId,
      signatureUrl,
      completedBy: req.user?.id
    });

    res.json({
      message: 'Signature uploaded and delivery completed',
      signatureUrl,
      delivery: updatedDelivery
    });

  } catch (error) {
    logger.error('Error uploading signature', error);
    
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/uploads/delivery-photo - Upload delivery photo
router.post('/delivery-photo', requirePermission('deliveries.write'), upload.single('photo'), async (req, res) => {
  try {
    const { deliveryId, description } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        error: 'No photo file uploaded'
      });
    }

    if (!deliveryId) {
      return res.status(400).json({
        error: 'Delivery ID is required'
      });
    }

    // Verify delivery exists
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId }
    });

    if (!delivery) {
      return res.status(404).json({
        error: 'Delivery not found'
      });
    }

    // Check if user can update this delivery
    if (req.user?.role === 'DRIVER' && delivery.driverId !== req.user.id) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    const photoUrl = `/api/uploads/files/photos/${file.filename}`;

    // Update delivery with photo
    await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        photo: photoUrl,
        notes: description || delivery.notes
      }
    });

    logger.info('Delivery photo uploaded', {
      deliveryId,
      photoUrl,
      uploadedBy: req.user?.id
    });

    res.json({
      message: 'Delivery photo uploaded successfully',
      photoUrl
    });

  } catch (error) {
    logger.error('Error uploading delivery photo', error);
    
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// DELETE /api/uploads/files/:type/:filename - Delete uploaded file
router.delete('/files/:type/:filename', requirePermission('uploads.delete'), async (req, res) => {
  try {
    const { type, filename } = req.params;
    const filePath = path.join(uploadsDir, type, filename);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: 'File not found'
      });
    }

    // Delete the file
    fs.unlinkSync(filePath);

    logger.info('File deleted', {
      type,
      filename,
      deletedBy: req.user?.id
    });

    res.json({
      message: 'File deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting file', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

export default router;
