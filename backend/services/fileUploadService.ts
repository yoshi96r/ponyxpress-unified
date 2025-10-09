import { Pool } from 'pg';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';

export interface UploadedFile {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  uploadedBy: string;
  uploadedAt: Date;
  metadata?: any;
}

export class FileUploadService {
  private pool: Pool;
  private uploadDir: string;
  private maxFileSize: number;
  private allowedMimeTypes: string[];

  constructor(pool: Pool, config?: {
    uploadDir?: string;
    maxFileSize?: number;
    allowedMimeTypes?: string[];
  }) {
    this.pool = pool;
    this.uploadDir = config?.uploadDir || path.join(process.cwd(), 'uploads');
    this.maxFileSize = config?.maxFileSize || 10 * 1024 * 1024; // 10MB default
    this.allowedMimeTypes = config?.allowedMimeTypes || [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'image/svg+xml'
    ];
  }

  /**
   * Initialize upload directory
   */
  async initialize() {
    try {
      await fs.mkdir(this.uploadDir, { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'signatures'), { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'photos'), { recursive: true });
      await fs.mkdir(path.join(this.uploadDir, 'documents'), { recursive: true });
      console.log('✅ Upload directories initialized');
    } catch (error) {
      console.error('❌ Failed to initialize upload directories:', error);
      throw error;
    }
  }

  /**
   * Upload a file
   */
  async uploadFile(file: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
    size: number;
  }, userId: string, category: 'signature' | 'photo' | 'document' = 'document', metadata?: any): Promise<UploadedFile> {
    
    // Validate file size
    if (file.size > this.maxFileSize) {
      throw new Error(`File size exceeds maximum allowed size of ${this.maxFileSize / 1024 / 1024}MB`);
    }

    // Validate MIME type
    if (!this.allowedMimeTypes.includes(file.mimeType)) {
      throw new Error(`File type ${file.mimeType} is not allowed`);
    }

    // Generate unique filename
    const fileId = crypto.randomUUID();
    const ext = path.extname(file.originalName);
    const filename = `${fileId}${ext}`;
    const categoryDir = path.join(this.uploadDir, category);
    const filePath = path.join(categoryDir, filename);

    try {
      // Save file to disk
      await fs.writeFile(filePath, file.buffer);

      // Save file metadata to database
      const query = `
        INSERT INTO uploaded_files (
          id, filename, original_name, mime_type, size, 
          category, uploaded_by, metadata, created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
        RETURNING *
      `;

      const result = await this.pool.query(query, [
        fileId,
        filename,
        file.originalName,
        file.mimeType,
        file.size,
        category,
        userId,
        JSON.stringify(metadata || {})
      ]);

      const uploadedFile = result.rows[0];

      return {
        id: uploadedFile.id,
        filename: uploadedFile.filename,
        originalName: uploadedFile.original_name,
        mimeType: uploadedFile.mime_type,
        size: uploadedFile.size,
        url: `/uploads/${category}/${filename}`,
        uploadedBy: uploadedFile.uploaded_by,
        uploadedAt: uploadedFile.created_at,
        metadata: uploadedFile.metadata
      };

    } catch (error) {
      // Clean up file if database insert fails
      try {
        await fs.unlink(filePath);
      } catch (unlinkError) {
        console.error('Failed to clean up file after error:', unlinkError);
      }
      throw error;
    }
  }

  /**
   * Upload signature (base64 data URL)
   */
  async uploadSignature(dataUrl: string, userId: string, packageId: string): Promise<UploadedFile> {
    // Extract base64 data
    const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error('Invalid data URL format');
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');

    return this.uploadFile({
      buffer,
      originalName: `signature_${packageId}.png`,
      mimeType,
      size: buffer.length
    }, userId, 'signature', { packageId });
  }

  /**
   * Upload delivery photo
   */
  async uploadDeliveryPhoto(file: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
    size: number;
  }, userId: string, packageId: string, location?: { lat: number; lng: number }): Promise<UploadedFile> {
    
    return this.uploadFile(file, userId, 'photo', {
      packageId,
      location,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Get file by ID
   */
  async getFile(fileId: string): Promise<UploadedFile | null> {
    const query = `
      SELECT * FROM uploaded_files WHERE id = $1
    `;

    const result = await this.pool.query(query, [fileId]);

    if (result.rows.length === 0) {
      return null;
    }

    const file = result.rows[0];

    return {
      id: file.id,
      filename: file.filename,
      originalName: file.original_name,
      mimeType: file.mime_type,
      size: file.size,
      url: `/uploads/${file.category}/${file.filename}`,
      uploadedBy: file.uploaded_by,
      uploadedAt: file.created_at,
      metadata: file.metadata
    };
  }

  /**
   * Get file buffer
   */
  async getFileBuffer(fileId: string): Promise<Buffer | null> {
    const file = await this.getFile(fileId);
    if (!file) {
      return null;
    }

    const query = `SELECT category FROM uploaded_files WHERE id = $1`;
    const result = await this.pool.query(query, [fileId]);
    const category = result.rows[0]?.category || 'document';

    const filePath = path.join(this.uploadDir, category, file.filename);

    try {
      return await fs.readFile(filePath);
    } catch (error) {
      console.error('Error reading file:', error);
      return null;
    }
  }

  /**
   * Get files by package ID
   */
  async getFilesByPackage(packageId: string): Promise<UploadedFile[]> {
    const query = `
      SELECT * FROM uploaded_files 
      WHERE metadata->>'packageId' = $1
      ORDER BY created_at DESC
    `;

    const result = await this.pool.query(query, [packageId]);

    return result.rows.map(file => ({
      id: file.id,
      filename: file.filename,
      originalName: file.original_name,
      mimeType: file.mime_type,
      size: file.size,
      url: `/uploads/${file.category}/${file.filename}`,
      uploadedBy: file.uploaded_by,
      uploadedAt: file.created_at,
      metadata: file.metadata
    }));
  }

  /**
   * Delete file
   */
  async deleteFile(fileId: string): Promise<boolean> {
    const file = await this.getFile(fileId);
    if (!file) {
      return false;
    }

    const query = `SELECT category FROM uploaded_files WHERE id = $1`;
    const result = await this.pool.query(query, [fileId]);
    const category = result.rows[0]?.category || 'document';

    const filePath = path.join(this.uploadDir, category, file.filename);

    try {
      // Delete from filesystem
      await fs.unlink(filePath);

      // Delete from database
      await this.pool.query('DELETE FROM uploaded_files WHERE id = $1', [fileId]);

      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  /**
   * Get storage statistics
   */
  async getStorageStats(): Promise<{
    totalFiles: number;
    totalSize: number;
    byCategory: { category: string; count: number; size: number }[];
  }> {
    const query = `
      SELECT 
        COUNT(*) as total_files,
        SUM(size) as total_size,
        category,
        COUNT(*) as category_count,
        SUM(size) as category_size
      FROM uploaded_files
      GROUP BY category
    `;

    const result = await this.pool.query(query);

    const totalFiles = result.rows.reduce((sum, row) => sum + parseInt(row.category_count), 0);
    const totalSize = result.rows.reduce((sum, row) => sum + parseInt(row.category_size), 0);

    return {
      totalFiles,
      totalSize,
      byCategory: result.rows.map(row => ({
        category: row.category,
        count: parseInt(row.category_count),
        size: parseInt(row.category_size)
      }))
    };
  }
}

export default FileUploadService;

