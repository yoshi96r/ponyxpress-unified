import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        employeeId: string;
        role: string;
        email: string;
        name: string;
      };
    }
  }
}

export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        error: 'Access token required'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    // Check if session is still active in database
    const session = await prisma.userSession.findFirst({
      where: {
        token,
        isActive: true,
        expiresAt: { gt: new Date() }
      },
      include: {
        user: {
          select: {
            id: true,
            employeeId: true,
            email: true,
            name: true,
            role: true,
            isActive: true
          }
        }
      }
    });

    if (!session || !session.user.isActive) {
      return res.status(401).json({
        error: 'Invalid or expired token'
      });
    }

    // Add user to request object
    req.user = session.user;
    next();

  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        error: 'Invalid token'
      });
    }

    logger.error('Authentication middleware error', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Role-based authorization middleware
export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn('Unauthorized access attempt', {
        userId: req.user.id,
        userRole: req.user.role,
        requiredRoles: allowedRoles,
        endpoint: req.path
      });

      return res.status(403).json({
        error: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Permission-based authorization middleware
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required'
      });
    }

    // Define role permissions (this could be moved to database)
    const rolePermissions: Record<string, string[]> = {
      SUPER_ADMIN: ['*'], // All permissions
      LOGISTICS_MANAGER: [
        'packages.read', 'packages.write', 'packages.delete',
        'routes.read', 'routes.write', 'routes.delete',
        'deliveries.read', 'deliveries.write', 'deliveries.delete',
        'vehicles.read', 'vehicles.write', 'vehicles.delete',
        'analytics.read', 'users.read', 'users.write'
      ],
      OPERATIONS_MANAGER: [
        'packages.read', 'packages.write', 'packages.delete',
        'routes.read', 'routes.write', 'routes.delete',
        'deliveries.read', 'deliveries.write', 'deliveries.delete',
        'vehicles.read', 'vehicles.write', 'vehicles.delete',
        'analytics.read', 'users.read'
      ],
      ROUTE_SUPERVISOR: [
        'packages.read', 'routes.read', 'routes.write', 'deliveries.read',
        'deliveries.write', 'vehicles.read'
      ],
      DISPATCHER: [
        'packages.read', 'packages.write', 'routes.read', 'routes.write',
        'deliveries.read', 'vehicles.read'
      ],
      DRIVER: [
        'packages.read', 'deliveries.read', 'deliveries.write',
        'routes.read', 'vehicles.read'
      ],
      WAREHOUSE_MANAGER: [
        'packages.read', 'packages.write', 'vehicles.read', 'analytics.read'
      ],
      CUSTOMER_SERVICE: [
        'packages.read', 'deliveries.read', 'customers.read', 'customers.write'
      ],
      FLEET_MANAGER: [
        'vehicles.read', 'vehicles.write', 'vehicles.delete', 'routes.read', 'analytics.read'
      ],
      ANALYTICS_MANAGER: [
        'analytics.read', 'analytics.write', 'packages.read', 'deliveries.read'
      ],
      QUALITY_ASSURANCE: [
        'packages.read', 'deliveries.read', 'analytics.read'
      ],
      TRAINING_COORDINATOR: [
        'users.read', 'analytics.read'
      ],
      MAINTENANCE_SUPERVISOR: [
        'vehicles.read', 'vehicles.write'
      ],
      SECURITY_OFFICER: [
        'users.read', 'analytics.read'
      ],
      CUSTOMER: [
        'packages.read', 'deliveries.read'
      ],
      VENDOR: [
        'packages.read'
      ]
    };

    const userPermissions = rolePermissions[req.user.role] || [];
    
    // Check if user has the required permission or is super admin
    if (!userPermissions.includes('*') && !userPermissions.includes(permission)) {
      logger.warn('Permission denied', {
        userId: req.user.id,
        userRole: req.user.role,
        requiredPermission: permission,
        endpoint: req.path
      });

      return res.status(403).json({
        error: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Middleware to check if user owns the resource or has admin privileges
export const requireOwnershipOrAdmin = (resourceUserIdField: string = 'userId') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required'
      });
    }

    // Super admins and managers can access any resource
    const adminRoles = ['SUPER_ADMIN', 'LOGISTICS_MANAGER', 'OPERATIONS_MANAGER'];
    if (adminRoles.includes(req.user.role)) {
      return next();
    }

    // For other users, check if they own the resource
    const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];
    
    if (resourceUserId && resourceUserId !== req.user.id) {
      return res.status(403).json({
        error: 'Access denied: You can only access your own resources'
      });
    }

    next();
  };
};
