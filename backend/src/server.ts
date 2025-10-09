import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth';
import packageRoutes from './routes/packages';
import routeRoutes from './routes/routes';
import deliveryRoutes from './routes/deliveries';
import vehicleRoutes from './routes/vehicles';
import analyticsRoutes from './routes/analytics';
import uploadRoutes from './routes/uploads';
import notificationRoutes from './routes/notifications';
import usersRoutes from './routes/users';

// Import rideshare routes (B2B + Consumer)
import companiesRoutes from '../routes/companies';
import driversRoutes from '../routes/drivers';
import pricingRoutes from '../routes/pricing';
import ridesRoutes from '../routes/rides';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';
import { authenticateToken } from './middleware/auth';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authenticateToken, usersRoutes);
app.use('/api/packages', authenticateToken, packageRoutes);
app.use('/api/routes', authenticateToken, routeRoutes);
app.use('/api/deliveries', authenticateToken, deliveryRoutes);
app.use('/api/vehicles', authenticateToken, vehicleRoutes);
app.use('/api/analytics', authenticateToken, analyticsRoutes);
app.use('/api/uploads', authenticateToken, uploadRoutes);
app.use('/api/notifications', authenticateToken, notificationRoutes);

// Rideshare API Routes (B2B + Consumer)
app.use('/api/companies', companiesRoutes);
app.use('/api/drivers', driversRoutes);
app.use('/api/pricing', pricingRoutes);
app.use('/api/rides', ridesRoutes);

// WebSocket connection handling
io.on('connection', (socket) => {
  logger.info('Client connected', { socketId: socket.id });

  // Join driver to their specific room for real-time updates
  socket.on('join-driver-room', (driverId: string) => {
    socket.join(`driver-${driverId}`);
    logger.info('Driver joined room', { driverId, socketId: socket.id });
  });

  // Handle location updates from drivers
  socket.on('location-update', (data: {
    driverId: string;
    location: { lat: number; lng: number };
    timestamp: string;
  }) => {
    // Broadcast location update to relevant rooms
    socket.to(`driver-${data.driverId}`).emit('driver-location', data);
    
    // You can also save to database here for tracking history
    logger.info('Location update received', data);
  });

  // Handle delivery status updates
  socket.on('delivery-update', (data: {
    deliveryId: string;
    status: string;
    timestamp: string;
  }) => {
    // Broadcast delivery update to all connected clients
    io.emit('delivery-status-update', data);
    logger.info('Delivery update received', data);
  });

  socket.on('disconnect', () => {
    logger.info('Client disconnected', { socketId: socket.id });
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  logger.info(`🚀 Pony-Xpress Backend Server running on port ${PORT}`);
  logger.info(`📊 Health check: http://localhost:${PORT}/health`);
  logger.info(`🔌 WebSocket server ready for real-time connections`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

export { io };
