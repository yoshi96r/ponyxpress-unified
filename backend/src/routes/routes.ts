import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { requirePermission } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createRouteSchema = z.object({
  name: z.string().min(1).max(100),
  driverId: z.string(),
  vehicleId: z.string().optional(),
  date: z.string().datetime(),
  packageIds: z.array(z.string()).optional()
});

const updateRouteSchema = createRouteSchema.partial();

// GET /api/routes - Get all routes
router.get('/', requirePermission('routes.read'), async (req, res) => {
  try {
    const {
      page = '1',
      limit = '20',
      driverId,
      status,
      date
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

    if (date) {
      const startDate = new Date(date as string);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      
      where.date = {
        gte: startDate,
        lt: endDate
      };
    }

    // For drivers, only show their own routes
    if (req.user?.role === 'DRIVER') {
      where.driverId = req.user.id;
    }

    const [routes, total] = await Promise.all([
      prisma.route.findMany({
        where,
        skip,
        take: limitNum,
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
          },
          packages: {
            select: {
              id: true,
              trackingNumber: true,
              status: true,
              priority: true,
              recipientName: true,
              address: true
            }
          },
          _count: {
            select: {
              packages: true,
              deliveries: true
            }
          }
        },
        orderBy: {
          date: 'desc'
        }
      }),
      prisma.route.count({ where })
    ]);

    res.json({
      routes,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    logger.error('Error fetching routes', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/routes/:id - Get route by ID
router.get('/:id', requirePermission('routes.read'), async (req, res) => {
  try {
    const { id } = req.params;

    const route = await prisma.route.findUnique({
      where: { id },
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
            model: true,
            currentLocation: true
          }
        },
        packages: {
          include: {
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
          }
        },
        deliveries: {
          include: {
            package: {
              select: {
                id: true,
                trackingNumber: true,
                recipientName: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    if (!route) {
      return res.status(404).json({
        error: 'Route not found'
      });
    }

    // Check if user can access this route
    if (req.user?.role === 'DRIVER' && route.driverId !== req.user.id) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    res.json(route);

  } catch (error) {
    logger.error('Error fetching route', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/routes - Create new route
router.post('/', requirePermission('routes.write'), async (req, res) => {
  try {
    const routeData = createRouteSchema.parse(req.body);

    // Verify driver exists
    const driver = await prisma.user.findUnique({
      where: { id: routeData.driverId }
    });

    if (!driver) {
      return res.status(400).json({
        error: 'Driver not found'
      });
    }

    // Verify vehicle exists if provided
    if (routeData.vehicleId) {
      const vehicle = await prisma.vehicle.findUnique({
        where: { id: routeData.vehicleId }
      });

      if (!vehicle) {
        return res.status(400).json({
          error: 'Vehicle not found'
        });
      }
    }

    const route = await prisma.route.create({
      data: {
        name: routeData.name,
        driverId: routeData.driverId,
        vehicleId: routeData.vehicleId,
        date: new Date(routeData.date),
        status: 'PLANNED'
      },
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
    });

    // Assign packages to route if provided
    if (routeData.packageIds && routeData.packageIds.length > 0) {
      await prisma.package.updateMany({
        where: {
          id: { in: routeData.packageIds }
        },
        data: {
          routeId: route.id
        }
      });
    }

    logger.info('Route created', {
      routeId: route.id,
      driverId: route.driverId,
      createdBy: req.user?.id
    });

    res.status(201).json(route);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error creating route', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// PUT /api/routes/:id - Update route
router.put('/:id', requirePermission('routes.write'), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = updateRouteSchema.parse(req.body);

    const existingRoute = await prisma.route.findUnique({
      where: { id }
    });

    if (!existingRoute) {
      return res.status(404).json({
        error: 'Route not found'
      });
    }

    const route = await prisma.route.update({
      where: { id },
      data: {
        ...updateData,
        ...(updateData.date && { date: new Date(updateData.date) })
      },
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
    });

    logger.info('Route updated', {
      routeId: route.id,
      updatedBy: req.user?.id
    });

    res.json(route);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error updating route', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/routes/:id/optimize - Optimize route
router.post('/:id/optimize', requirePermission('routes.write'), async (req, res) => {
  try {
    const { id } = req.params;

    const route = await prisma.route.findUnique({
      where: { id },
      include: {
        packages: {
          select: {
            id: true,
            coordinates: true,
            priority: true,
            deliveryWindow: true
          }
        }
      }
    });

    if (!route) {
      return res.status(404).json({
        error: 'Route not found'
      });
    }

    // Simple optimization algorithm (in production, use external APIs)
    const optimizedPackages = route.packages.sort((a, b) => {
      // Sort by priority first, then by delivery window
      const priorityOrder = { EXPRESS: 0, PRIORITY: 1, STANDARD: 2, GROUND: 3 };
      const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 3;
      const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 3;
      
      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }
      
      // If same priority, sort by delivery window start time
      if (a.deliveryWindow && b.deliveryWindow) {
        const aWindow = a.deliveryWindow as any;
        const bWindow = b.deliveryWindow as any;
        return aWindow.start.localeCompare(bWindow.start);
      }
      
      return 0;
    });

    const optimizedOrder = optimizedPackages.map(pkg => pkg.id);

    // Calculate estimated metrics
    const totalDistance = optimizedPackages.length * 5; // Mock calculation
    const estimatedDuration = optimizedPackages.length * 15; // 15 minutes per stop
    const fuelEstimate = totalDistance * 0.1; // Mock fuel calculation

    const updatedRoute = await prisma.route.update({
      where: { id },
      data: {
        optimizedOrder,
        totalDistance,
        estimatedDuration,
        fuelEstimate
      }
    });

    logger.info('Route optimized', {
      routeId: id,
      packageCount: optimizedPackages.length,
      optimizedBy: req.user?.id
    });

    res.json({
      route: updatedRoute,
      optimization: {
        totalDistance,
        estimatedDuration,
        fuelEstimate,
        optimizedOrder
      }
    });

  } catch (error) {
    logger.error('Error optimizing route', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

export default router;
