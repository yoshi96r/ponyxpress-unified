import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { requirePermission } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createVehicleSchema = z.object({
  vehicleNumber: z.string().min(1).max(20),
  make: z.string().min(1).max(50),
  model: z.string().min(1).max(50),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  capacity: z.number().positive(),
  fuelType: z.enum(['GASOLINE', 'DIESEL', 'ELECTRIC', 'HYBRID']),
  status: z.enum(['ACTIVE', 'MAINTENANCE', 'RETIRED']).optional()
});

const updateVehicleSchema = createVehicleSchema.partial();

// GET /api/vehicles - Get all vehicles
router.get('/', requirePermission('vehicles.read'), async (req, res) => {
  try {
    const {
      page = '1',
      limit = '20',
      status,
      search
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { vehicleNumber: { contains: search as string, mode: 'insensitive' } },
        { make: { contains: search as string, mode: 'insensitive' } },
        { model: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [vehicles, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          routes: {
            where: {
              date: {
                gte: new Date(new Date().setHours(0, 0, 0, 0))
              }
            },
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
          fuelEntries: {
            orderBy: {
              date: 'desc'
            },
            take: 1
          },
          _count: {
            select: {
              routes: true,
              fuelEntries: true
            }
          }
        },
        orderBy: {
          vehicleNumber: 'asc'
        }
      }),
      prisma.vehicle.count({ where })
    ]);

    res.json({
      vehicles,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    logger.error('Error fetching vehicles', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/vehicles/:id - Get vehicle by ID
router.get('/:id', requirePermission('vehicles.read'), async (req, res) => {
  try {
    const { id } = req.params;

    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        routes: {
          include: {
            driver: {
              select: {
                id: true,
                name: true,
                employeeId: true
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
        },
        fuelEntries: {
          orderBy: {
            date: 'desc'
          }
        }
      }
    });

    if (!vehicle) {
      return res.status(404).json({
        error: 'Vehicle not found'
      });
    }

    res.json(vehicle);

  } catch (error) {
    logger.error('Error fetching vehicle', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/vehicles - Create new vehicle
router.post('/', requirePermission('vehicles.write'), async (req, res) => {
  try {
    const vehicleData = createVehicleSchema.parse(req.body);

    // Check if vehicle number already exists
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { vehicleNumber: vehicleData.vehicleNumber }
    });

    if (existingVehicle) {
      return res.status(400).json({
        error: 'Vehicle number already exists'
      });
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        ...vehicleData,
        status: vehicleData.status || 'ACTIVE'
      }
    });

    logger.info('Vehicle created', {
      vehicleId: vehicle.id,
      vehicleNumber: vehicle.vehicleNumber,
      createdBy: req.user?.id
    });

    res.status(201).json(vehicle);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error creating vehicle', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// PUT /api/vehicles/:id - Update vehicle
router.put('/:id', requirePermission('vehicles.write'), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = updateVehicleSchema.parse(req.body);

    const existingVehicle = await prisma.vehicle.findUnique({
      where: { id }
    });

    if (!existingVehicle) {
      return res.status(404).json({
        error: 'Vehicle not found'
      });
    }

    // Check if vehicle number already exists (if being updated)
    if (updateData.vehicleNumber && updateData.vehicleNumber !== existingVehicle.vehicleNumber) {
      const duplicateVehicle = await prisma.vehicle.findUnique({
        where: { vehicleNumber: updateData.vehicleNumber }
      });

      if (duplicateVehicle) {
        return res.status(400).json({
          error: 'Vehicle number already exists'
        });
      }
    }

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: updateData
    });

    logger.info('Vehicle updated', {
      vehicleId: vehicle.id,
      updatedBy: req.user?.id
    });

    res.json(vehicle);

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error updating vehicle', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// DELETE /api/vehicles/:id - Delete vehicle (Admin only)
router.delete('/:id', requirePermission('vehicles.delete'), async (req, res) => {
  try {
    const { id } = req.params;

    const existingVehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        routes: {
          where: {
            status: {
              in: ['PLANNED', 'IN_PROGRESS']
            }
          }
        }
      }
    });

    if (!existingVehicle) {
      return res.status(404).json({
        error: 'Vehicle not found'
      });
    }

    // Prevent deletion if vehicle has active routes
    if (existingVehicle.routes.length > 0) {
      return res.status(400).json({
        error: 'Cannot delete vehicle with active routes'
      });
    }

    await prisma.vehicle.delete({
      where: { id }
    });

    logger.info('Vehicle deleted', {
      vehicleId: id,
      deletedBy: req.user?.id
    });

    res.json({
      message: 'Vehicle deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting vehicle', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/vehicles/:id/fuel - Add fuel entry
router.post('/:id/fuel', requirePermission('vehicles.write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, cost, odometer, notes } = req.body;

    const vehicle = await prisma.vehicle.findUnique({
      where: { id }
    });

    if (!vehicle) {
      return res.status(404).json({
        error: 'Vehicle not found'
      });
    }

    const fuelEntry = await prisma.fuelEntry.create({
      data: {
        vehicleId: id,
        amount: parseFloat(amount),
        cost: parseFloat(cost),
        odometer: parseInt(odometer),
        notes,
        date: new Date()
      }
    });

    logger.info('Fuel entry added', {
      vehicleId: id,
      fuelEntryId: fuelEntry.id,
      addedBy: req.user?.id
    });

    res.status(201).json(fuelEntry);

  } catch (error) {
    logger.error('Error adding fuel entry', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/vehicles/:id/location - Get current vehicle location
router.get('/:id/location', requirePermission('vehicles.read'), async (req, res) => {
  try {
    const { id } = req.params;

    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      select: {
        id: true,
        vehicleNumber: true,
        currentLocation: true,
        lastLocationUpdate: true
      }
    });

    if (!vehicle) {
      return res.status(404).json({
        error: 'Vehicle not found'
      });
    }

    res.json({
      vehicleId: vehicle.id,
      vehicleNumber: vehicle.vehicleNumber,
      location: vehicle.currentLocation,
      lastUpdate: vehicle.lastLocationUpdate
    });

  } catch (error) {
    logger.error('Error fetching vehicle location', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// PUT /api/vehicles/:id/location - Update vehicle location
router.put('/:id/location', requirePermission('vehicles.write'), async (req, res) => {
  try {
    const { id } = req.params;
    const { lat, lng } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({
        error: 'Latitude and longitude are required'
      });
    }

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: {
        currentLocation: { lat: parseFloat(lat), lng: parseFloat(lng) },
        lastLocationUpdate: new Date()
      }
    });

    // Emit real-time location update via WebSocket
    const io = req.app.get('io');
    if (io) {
      io.emit('vehicle-location-update', {
        vehicleId: id,
        vehicleNumber: vehicle.vehicleNumber,
        location: { lat: parseFloat(lat), lng: parseFloat(lng) },
        timestamp: new Date().toISOString()
      });
    }

    logger.info('Vehicle location updated', {
      vehicleId: id,
      location: { lat, lng },
      updatedBy: req.user?.id
    });

    res.json({
      message: 'Location updated successfully',
      location: vehicle.currentLocation,
      lastUpdate: vehicle.lastLocationUpdate
    });

  } catch (error) {
    logger.error('Error updating vehicle location', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

export default router;
