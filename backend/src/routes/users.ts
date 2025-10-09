import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { requireRole, requirePermission } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createUserSchema = z.object({
  employeeId: z.string().min(3).max(20),
  email: z.string().email(),
  name: z.string().min(2).max(100),
  password: z.string().min(8),
  role: z.enum([
    'SUPER_ADMIN', 'LOGISTICS_MANAGER', 'OPERATIONS_MANAGER', 'ROUTE_SUPERVISOR',
    'DISPATCHER', 'DRIVER', 'WAREHOUSE_MANAGER', 'CUSTOMER_SERVICE',
    'FLEET_MANAGER', 'ANALYTICS_MANAGER', 'QUALITY_ASSURANCE',
    'TRAINING_COORDINATOR', 'MAINTENANCE_SUPERVISOR', 'SECURITY_OFFICER',
    'CUSTOMER', 'VENDOR'
  ]),
  isActive: z.boolean().optional()
});

const updateUserSchema = z.object({
  employeeId: z.string().min(3).max(20).optional(),
  email: z.string().email().optional(),
  name: z.string().min(2).max(100).optional(),
  password: z.string().min(8).optional(),
  role: z.enum([
    'SUPER_ADMIN', 'LOGISTICS_MANAGER', 'OPERATIONS_MANAGER', 'ROUTE_SUPERVISOR',
    'DISPATCHER', 'DRIVER', 'WAREHOUSE_MANAGER', 'CUSTOMER_SERVICE',
    'FLEET_MANAGER', 'ANALYTICS_MANAGER', 'QUALITY_ASSURANCE',
    'TRAINING_COORDINATOR', 'MAINTENANCE_SUPERVISOR', 'SECURITY_OFFICER',
    'CUSTOMER', 'VENDOR'
  ]).optional(),
  isActive: z.boolean().optional()
});

// GET /api/users - Get all users (Admin only)
router.get('/', requireRole(['SUPER_ADMIN', 'LOGISTICS_MANAGER', 'OPERATIONS_MANAGER']), async (req, res) => {
  try {
    const {
      page = '1',
      limit = '20',
      role,
      search,
      isActive
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {};

    if (role) {
      where.role = role;
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    if (search) {
      where.OR = [
        { employeeId: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { name: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          employeeId: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              routes: true,
              deliveries: true
            }
          }
        },
        skip,
        take: limitNum,
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    logger.error('Error fetching users', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/users/:id - Get user by ID (Admin only)
router.get('/:id', requireRole(['SUPER_ADMIN', 'LOGISTICS_MANAGER', 'OPERATIONS_MANAGER']), async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        employeeId: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        routes: {
          select: {
            id: true,
            name: true,
            date: true,
            status: true
          },
          orderBy: {
            date: 'desc'
          },
          take: 10
        },
        deliveries: {
          select: {
            id: true,
            status: true,
            deliveryDate: true,
            package: {
              select: {
                trackingNumber: true,
                recipientName: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          },
          take: 10
        },
        _count: {
          select: {
            routes: true,
            deliveries: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.json(user);

  } catch (error) {
    logger.error('Error fetching user', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/users - Create new user (Admin only)
router.post('/', requireRole(['SUPER_ADMIN', 'LOGISTICS_MANAGER']), async (req, res) => {
  try {
    const userData = createUserSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { employeeId: userData.employeeId },
          { email: userData.email }
        ]
      }
    });

    if (existingUser) {
      return res.status(409).json({
        error: 'User already exists with this employee ID or email'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        ...userData,
        password: hashedPassword
      },
      select: {
        id: true,
        employeeId: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    });

    logger.info('User created by admin', {
      userId: user.id,
      employeeId: user.employeeId,
      role: user.role,
      createdBy: req.user?.id
    });

    res.status(201).json({
      message: 'User created successfully',
      user
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error creating user', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// PUT /api/users/:id - Update user (Admin only)
router.put('/:id', requireRole(['SUPER_ADMIN', 'LOGISTICS_MANAGER']), async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = updateUserSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Check for duplicate employeeId or email if being updated
    if (updateData.employeeId || updateData.email) {
      const duplicateUser = await prisma.user.findFirst({
        where: {
          AND: [
            { id: { not: id } },
            {
              OR: [
                updateData.employeeId ? { employeeId: updateData.employeeId } : {},
                updateData.email ? { email: updateData.email } : {}
              ].filter(obj => Object.keys(obj).length > 0)
            }
          ]
        }
      });

      if (duplicateUser) {
        return res.status(409).json({
          error: 'User with this employee ID or email already exists'
        });
      }
    }

    // Hash password if being updated
    const dataToUpdate: any = { ...updateData };
    if (updateData.password) {
      dataToUpdate.password = await bcrypt.hash(updateData.password, 12);
    }

    const user = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        employeeId: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        updatedAt: true
      }
    });

    logger.info('User updated by admin', {
      userId: user.id,
      updatedBy: req.user?.id
    });

    res.json({
      message: 'User updated successfully',
      user
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Error updating user', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// DELETE /api/users/:id - Delete user (Super Admin only)
router.delete('/:id', requireRole(['SUPER_ADMIN']), async (req, res) => {
  try {
    const { id } = req.params;

    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Prevent deleting yourself
    if (id === req.user?.id) {
      return res.status(400).json({
        error: 'Cannot delete your own account'
      });
    }

    await prisma.user.delete({
      where: { id }
    });

    logger.info('User deleted by admin', {
      deletedUserId: id,
      deletedBy: req.user?.id
    });

    res.json({
      message: 'User deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting user', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

export default router;

