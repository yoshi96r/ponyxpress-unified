import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { requirePermission } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createPackageSchema = z.object({
  trackingNumber: z.string().min(10).max(50),
  recipientName: z.string().min(2).max(100),
  recipientPhone: z.string().optional(),
  recipientEmail: z.string().email().optional(),
  address: z.string().min(5).max(200),
  city: z.string().min(2).max(50),
  state: z.string().min(2).max(50),
  zipCode: z.string().min(5).max(10),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number()
  }).optional(),
  weight: z.number().positive(),
  dimensions: z.object({
    length: z.number().positive(),
    width: z.number().positive(),
    height: z.number().positive()
  }),
  priority: z.enum(['EXPRESS', 'PRIORITY', 'STANDARD', 'GROUND']),
  packageType: z.string().optional(),
  specialInstructions: z.string().optional(),
  requiresSignature: z.boolean().default(false),
  estimatedDeliveryDate: z.string().datetime().optional(),
  deliveryWindow: z.object({
    start: z.string(),
    end: z.string()
  }).optional()
});

const updatePackageSchema = createPackageSchema.partial();

// GET /api/packages - Get all packages with filtering and pagination
router.get('/', requirePermission('packages.read'), async (req, res) => {
  try {
    const {
      page = '1',
      limit = '20',
      status,
      priority,
      search,
      driverId,
      routeId
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (search) {
      where.OR = [
        { trackingNumber: { contains: search as string, mode: 'insensitive' } },
        { recipientName: { contains: search as string, mode: 'insensitive' } },
        { address: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (routeId) {
      where.routeId = routeId;
    }

    // For drivers, only show their assigned packages
    if (req.user?.role === 'DRIVER' && driverId) {
      where.route = {
        driverId: req.user.id
      };
    }

    const [packages, total] = await Promise.all([
      prisma.package.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          route: {
            select: {
              id: true,
              name: true,
              driver: {
                select: {
                  id: true,
                  name: true,
                  employeeId: true
                }
              }
            }
          },
          deliveries: {
            select: {
              id: true,
              status: true,
              attemptNumber: true,
              deliveryDate: true
            },
            orderBy: {
              createdAt: 'desc'
            },
            take: 1
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.package.count({ where })
    ]);

    res.json({
      packages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    logger.error('Error fetching packages', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/packages/:id - Get package by ID
router.get('/:id', requirePermission('packages.read'), async (req, res) => {
  try {
    const { id } = req.params;

    const package = await prisma.package.findUnique({
      where: { id },
      include: {
        route: {
          include: {
            driver: {
              select: {
                id: true,
                name: true,
                employeeId: true
              }
            }
          }
        },
        deliveries: {
          include: {
            driver: {
              select: {
                id: true,
                name: true,
                employeeId: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        trackingEvents: {
          orderBy: {
            timestamp: 'desc'
          }
        }
      }
    });

    if (!package) {
      return res.status(404).json({
        error: 'Package not found'
      });
    }

    res.json(package);

  } catch (error) {
    logger.error('Error fetching package', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/packages - Create new package
router.post('/', requirePermission('packages.write'), async (req, res) => {
  try {
    const packageData = createPackageSchema.parse(req.body);

    // Check if tracking number already exists
    const existingPackage = await prisma.package.findUnique({
      where: { trackingNumber: packageData.trackingNumber }
    });

    if (existingPackage) {
      return res.status(409).json({
        error: 'Package with this tracking number already exists'
      });
    }

    const package = await prisma.package.create({
      data: {
        ...packageData,
        status: 'PENDING'
      }
    });

    // Create initial tracking event
    await prisma.trackingEvent.create({
      data: {
        packageId: package.id,
        status: 'PENDING',
        description: 'Package created and ready for pickup'
      }
    });

    logger.info('Package created', {
      packageId: package.id,
      trackingNumber: package.trackingNumber,
      createdBy: req.user?.id
    });

    res.status(201).json(package);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error creating package', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// PUT /api/packages/:id - Update package
router.put('/:id', requirePermission('packages.write'), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = updatePackageSchema.parse(req.body);

    const existingPackage = await prisma.package.findUnique({
      where: { id }
    });

    if (!existingPackage) {
      return res.status(404).json({
        error: 'Package not found'
      });
    }

    const package = await prisma.package.update({
      where: { id },
      data: updateData
    });

    logger.info('Package updated', {
      packageId: package.id,
      updatedBy: req.user?.id
    });

    res.json(package);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error updating package', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/packages/:id/tracking-events - Add tracking event
router.post('/:id/tracking-events', requirePermission('packages.write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, location, coordinates, description } = req.body;

    const package = await prisma.package.findUnique({
      where: { id }
    });

    if (!package) {
      return res.status(404).json({
        error: 'Package not found'
      });
    }

    // Create tracking event
    const trackingEvent = await prisma.trackingEvent.create({
      data: {
        packageId: id,
        status,
        location,
        coordinates,
        description
      }
    });

    // Update package status
    await prisma.package.update({
      where: { id },
      data: { status }
    });

    logger.info('Tracking event added', {
      packageId: id,
      status,
      createdBy: req.user?.id
    });

    res.status(201).json(trackingEvent);

  } catch (error) {
    logger.error('Error adding tracking event', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// DELETE /api/packages/:id - Delete package (Admin only)
router.delete('/:id', requirePermission('packages.delete'), async (req, res) => {
  try {
    const { id } = req.params;

    const existingPackage = await prisma.package.findUnique({
      where: { id }
    });

    if (!existingPackage) {
      return res.status(404).json({
        error: 'Package not found'
      });
    }

    // Delete package (cascade will handle related records)
    await prisma.package.delete({
      where: { id }
    });

    logger.info('Package deleted', {
      packageId: id,
      deletedBy: req.user?.id
    });

    res.json({
      message: 'Package deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting package', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/packages/tracking/:trackingNumber - Public tracking endpoint
router.get('/tracking/:trackingNumber', async (req, res) => {
  try {
    const { trackingNumber } = req.params;

    const package = await prisma.package.findUnique({
      where: { trackingNumber },
      select: {
        id: true,
        trackingNumber: true,
        status: true,
        estimatedDeliveryDate: true,
        trackingEvents: {
          select: {
            status: true,
            location: true,
            description: true,
            timestamp: true
          },
          orderBy: {
            timestamp: 'desc'
          }
        }
      }
    });

    if (!package) {
      return res.status(404).json({
        error: 'Package not found'
      });
    }

    res.json(package);

  } catch (error) {
    logger.error('Error tracking package', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

export default router;
