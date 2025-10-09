import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import rateLimit from 'express-rate-limit';

const router = express.Router();
const prisma = new PrismaClient();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs for auth
  message: 'Too many authentication attempts, please try again later.'
});

// Validation schemas
const loginSchema = z.object({
  employeeId: z.string().min(3).max(20),
  password: z.string().min(6)
});

const registerSchema = z.object({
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
  ])
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { employeeId, password } = loginSchema.parse(req.body);

    // Find user by employee ID
    const user = await prisma.user.findUnique({
      where: { employeeId },
      select: {
        id: true,
        employeeId: true,
        email: true,
        name: true,
        password: true,
        role: true,
        isActive: true
      }
    });

    if (!user || !user.isActive) {
      logger.warn('Login attempt with invalid credentials', { employeeId });
      return res.status(401).json({
        error: 'Invalid credentials'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      logger.warn('Login attempt with wrong password', { employeeId });
      return res.status(401).json({
        error: 'Invalid credentials'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id,
        employeeId: user.employeeId,
        role: user.role
      },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    // Create session record
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await prisma.userSession.create({
      data: {
        userId: user.id,
        token,
        expiresAt
      }
    });

    logger.info('User logged in successfully', { 
      userId: user.id, 
      employeeId: user.employeeId,
      role: user.role
    });

    res.json({
      token,
      user: {
        id: user.id,
        employeeId: user.employeeId,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Login error', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const userData = registerSchema.parse(req.body);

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
        createdAt: true
      }
    });

    logger.info('New user registered', { 
      userId: user.id, 
      employeeId: user.employeeId,
      role: user.role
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

    logger.error('Registration error', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// POST /api/auth/logout
router.post('/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      // Deactivate session
      await prisma.userSession.updateMany({
        where: { token },
        data: { isActive: false }
      });
    }

    res.json({ message: 'Logged out successfully' });

  } catch (error) {
    logger.error('Logout error', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/auth/me
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        employeeId: true,
        email: true,
        name: true,
        role: true,
        isActive: true
      }
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    res.json({ user });

  } catch (error) {
    logger.error('Token verification error', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    // Check if session is still active
    const session = await prisma.userSession.findFirst({
      where: {
        token,
        isActive: true,
        expiresAt: { gt: new Date() }
      },
      include: { user: true }
    });

    if (!session) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    // Generate new token
    const newToken = jwt.sign(
      { 
        userId: session.user.id,
        employeeId: session.user.employeeId,
        role: session.user.role
      },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    // Update session
    const newExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await prisma.userSession.update({
      where: { id: session.id },
      data: {
        token: newToken,
        expiresAt: newExpiresAt
      }
    });

    res.json({
      token: newToken,
      user: {
        id: session.user.id,
        employeeId: session.user.employeeId,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role
      }
    });

  } catch (error) {
    logger.error('Token refresh error', error);
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
