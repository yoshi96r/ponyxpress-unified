import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { requirePermission } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createDeliverySchema = z.object({
  packageId: z.string(),
  routeId: z.string(),
  driverId: z.string()
});

const updateDeliverySchema = z.object({
  status: z.enum(['PENDING', 'IN_PROGRESS', 'DELIVERED', 'FAILED', 'RESCHEDULED']),
  notes: z.string().optional(),
  deliveryLocation: z.object({
    lat: z.number(),
    lng: z.number()
  }).optional(),
  signature: z.string().optional(),
  photo: z.string().optional()
});

// GET /api/deliveries - Get all deliveries
router.get('/', requirePermission('deliveries.read'), async (req, res) => {
  try {
    const {
      page = '1',
      limit = '20',
      driverId,
      status,
      routeId
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (driverId) {
      where.driverId = driverId;
    }

    if (status) {
      where.status = status;
    }

    if (routeId) {
      where.routeId = routeId;
    }

    // For drivers, only show their own deliveries
    if (req.user?.role === 'DRIVER') {
      where.driverId = req.user.id;
    }

    const [deliveries, total] = await Promise.all([
      prisma.delivery.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          package: {
            select: {
              id: true,
              trackingNumber: true,
              recipientName: true,
              address: true,
              priority: true,
              specialInstructions: true
            }
          },
          route: {
            select: {
              id: true,
              name: true,
              date: true
            }
          },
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
      }),
      prisma.delivery.count({ where })
    ]);

    res.json({
      deliveries,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    logger.error('Error fetching deliveries', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/deliveries/:id - Get delivery by ID
router.get('/:id', requirePermission('deliveries.read'), async (req, res) => {
  try {
    const { id } = req.params;

    const delivery = await prisma.delivery.findUnique({
      where: { id },
      include: {
        package: {
          include: {
            trackingEvents: {
              orderBy: {
                timestamp: 'desc'
              }
            }
          }
        },
        route: {
          include: {
            driver: {
              select: {
                id: true,
                name: true,
                employeeId: true
              }
            },
            vehicle: {
              select: {
                id: true,
                vehicleNumber: true,
                make: true,
                model: true
              }
            }
          }
        },
        driver: {
          select: {
            id: true,
            name: true,
            employeeId: true
          }
        }
      }
    });

    if (!delivery) {
      return res.status(404).json({
        error: 'Delivery not found'
      });
    }

    // Check if user can access this delivery
    if (req.user?.role === 'DRIVER' && delivery.driverId !== req.user.id) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    res.json(delivery);

  } catch (error) {
    logger.error('Error fetching delivery', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/deliveries - Create new delivery
router.post('/', requirePermission('deliveries.write'), async (req, res) => {
  try {
    const deliveryData = createDeliverySchema.parse(req.body);

    // Verify package exists
    const package = await prisma.package.findUnique({
      where: { id: deliveryData.packageId }
    });

    if (!package) {
      return res.status(400).json({
        error: 'Package not found'
      });
    }

    // Verify route exists
    const route = await prisma.route.findUnique({
      where: { id: deliveryData.routeId }
    });

    if (!route) {
      return res.status(400).json({
        error: 'Route not found'
      });
    }

    const delivery = await prisma.delivery.create({
      data: {
        packageId: deliveryData.packageId,
        routeId: deliveryData.routeId,
        driverId: deliveryData.driverId,
        status: 'PENDING',
        attemptNumber: 1
      },
      include: {
        package: {
          select: {
            id: true,
            trackingNumber: true,
            recipientName: true,
            address: true
          }
        },
        route: {
          select: {
            id: true,
            name: true
          }
        },
        driver: {
          select: {
            id: true,
            name: true,
            employeeId: true
          }
        }
      }
    });

    logger.info('Delivery created', {
      deliveryId: delivery.id,
      packageId: delivery.packageId,
      createdBy: req.user?.id
    });

    res.status(201).json(delivery);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error creating delivery', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// PUT /api/deliveries/:id - Update delivery status
router.put('/:id', requirePermission('deliveries.write'), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = updateDeliverySchema.parse(req.body);

    const existingDelivery = await prisma.delivery.findUnique({
      where: { id },
      include: {
        package: true
      }
    });

    if (!existingDelivery) {
      return res.status(404).json({
        error: 'Delivery not found'
      });
    }

    // Check if user can update this delivery
    if (req.user?.role === 'DRIVER' && existingDelivery.driverId !== req.user.id) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    const delivery = await prisma.delivery.update({
      where: { id },
      data: {
        ...updateData,
        ...(updateData.status === 'DELIVERED' && { deliveryDate: new Date() }),
        ...(updateData.status === 'DELIVERED' && { deliveryTime: new Date() })
      },
      include: {
        package: {
          select: {
            id: true,
            trackingNumber: true,
            recipientName: true,
            address: true
          }
        },
        route: {
          select: {
            id: true,
            name: true
          }
        },
        driver: {
          select: {
            id: true,
            name: true,
            employeeId: true
          }
        }
      }
    });

    // Update package status based on delivery status
    let packageStatus = existingDelivery.package.status;
    if (updateData.status === 'DELIVERED') {
      packageStatus = 'DELIVERED';
    } else if (updateData.status === 'FAILED') {
      packageStatus = 'FAILED';
    } else if (updateData.status === 'IN_PROGRESS') {
      packageStatus = 'OUT_FOR_DELIVERY';
    }

    await prisma.package.update({
      where: { id: existingDelivery.packageId },
      data: { status: packageStatus }
    });

    // Create tracking event
    await prisma.trackingEvent.create({
      data: {
        packageId: existingDelivery.packageId,
        status: packageStatus,
        description: `Delivery ${updateData.status.toLowerCase()}`,
        ...(updateData.deliveryLocation && { coordinates: updateData.deliveryLocation })
      }
    });

    logger.info('Delivery updated', {
      deliveryId: delivery.id,
      status: updateData.status,
      updatedBy: req.user?.id
    });

    res.json(delivery);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error updating delivery', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/deliveries/:id/signature - Add delivery signature
router.post('/:id/signature', requirePermission('deliveries.write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { signature } = req.body;

    if (!signature) {
      return res.status(400).json({
        error: 'Signature data required'
      });
    }

    const delivery = await prisma.delivery.findUnique({
      where: { id }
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

    const updatedDelivery = await prisma.delivery.update({
      where: { id },
      data: {
        signature,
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

    logger.info('Delivery signature added', {
      deliveryId: id,
      signedBy: req.user?.id
    });

    res.json({
      message: 'Signature added successfully',
      delivery: updatedDelivery
    });

  } catch (error) {
    logger.error('Error adding signature', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

export default router;
