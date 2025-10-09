import express from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { requirePermission } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/analytics/dashboard - Get dashboard analytics
router.get('/dashboard', requirePermission('analytics.read'), async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    // Calculate date range based on period
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case '24h':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    // Get package statistics
    const [
      totalPackages,
      deliveredPackages,
      pendingPackages,
      failedPackages,
      packagesByStatus,
      packagesByPriority,
      recentDeliveries,
      activeRoutes,
      totalVehicles,
      activeDrivers
    ] = await Promise.all([
      // Total packages in period
      prisma.package.count({
        where: {
          createdAt: { gte: startDate }
        }
      }),
      
      // Delivered packages
      prisma.package.count({
        where: {
          status: 'DELIVERED',
          createdAt: { gte: startDate }
        }
      }),
      
      // Pending packages
      prisma.package.count({
        where: {
          status: { in: ['PENDING', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'] }
        }
      }),
      
      // Failed packages
      prisma.package.count({
        where: {
          status: 'FAILED',
          createdAt: { gte: startDate }
        }
      }),
      
      // Packages by status
      prisma.package.groupBy({
        by: ['status'],
        where: {
          createdAt: { gte: startDate }
        },
        _count: {
          status: true
        }
      }),
      
      // Packages by priority
      prisma.package.groupBy({
        by: ['priority'],
        where: {
          createdAt: { gte: startDate }
        },
        _count: {
          priority: true
        }
      }),
      
      // Recent deliveries
      prisma.delivery.findMany({
        where: {
          status: 'DELIVERED',
          deliveryDate: { gte: startDate }
        },
        include: {
          package: {
            select: {
              trackingNumber: true,
              recipientName: true
            }
          },
          driver: {
            select: {
              name: true
            }
          }
        },
        orderBy: {
          deliveryDate: 'desc'
        },
        take: 10
      }),
      
      // Active routes today
      prisma.route.count({
        where: {
          date: {
            gte: new Date(now.setHours(0, 0, 0, 0)),
            lt: new Date(now.setHours(23, 59, 59, 999))
          },
          status: { in: ['PLANNED', 'IN_PROGRESS'] }
        }
      }),
      
      // Total vehicles
      prisma.vehicle.count({
        where: {
          status: 'ACTIVE'
        }
      }),
      
      // Active drivers today
      prisma.user.count({
        where: {
          role: 'DRIVER',
          routes: {
            some: {
              date: {
                gte: new Date(now.setHours(0, 0, 0, 0)),
                lt: new Date(now.setHours(23, 59, 59, 999))
              }
            }
          }
        }
      })
    ]);

    // Calculate delivery rate
    const deliveryRate = totalPackages > 0 ? (deliveredPackages / totalPackages) * 100 : 0;

    // Format status distribution
    const statusDistribution = packagesByStatus.reduce((acc, item) => {
      acc[item.status] = item._count.status;
      return acc;
    }, {} as Record<string, number>);

    // Format priority distribution
    const priorityDistribution = packagesByPriority.reduce((acc, item) => {
      acc[item.priority] = item._count.priority;
      return acc;
    }, {} as Record<string, number>);

    res.json({
      summary: {
        totalPackages,
        deliveredPackages,
        pendingPackages,
        failedPackages,
        deliveryRate: Math.round(deliveryRate * 100) / 100,
        activeRoutes,
        totalVehicles,
        activeDrivers
      },
      distributions: {
        status: statusDistribution,
        priority: priorityDistribution
      },
      recentActivity: {
        deliveries: recentDeliveries
      },
      period: {
        start: startDate.toISOString(),
        end: now.toISOString(),
        label: period
      }
    });

  } catch (error) {
    logger.error('Error fetching dashboard analytics', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/analytics/performance - Get performance metrics
router.get('/performance', requirePermission('analytics.read'), async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get performance metrics
    const [
      avgDeliveryTime,
      onTimeDeliveries,
      totalDeliveries,
      driverPerformance,
      routeEfficiency
    ] = await Promise.all([
      // Average delivery time (mock calculation)
      prisma.delivery.aggregate({
        where: {
          status: 'DELIVERED',
          deliveryDate: { gte: startDate }
        },
        _avg: {
          attemptNumber: true
        }
      }),
      
      // On-time deliveries (mock - assuming delivered on first attempt is on-time)
      prisma.delivery.count({
        where: {
          status: 'DELIVERED',
          attemptNumber: 1,
          deliveryDate: { gte: startDate }
        }
      }),
      
      // Total deliveries
      prisma.delivery.count({
        where: {
          status: 'DELIVERED',
          deliveryDate: { gte: startDate }
        }
      }),
      
      // Driver performance
      prisma.delivery.groupBy({
        by: ['driverId'],
        where: {
          status: 'DELIVERED',
          deliveryDate: { gte: startDate }
        },
        _count: {
          id: true
        },
        _avg: {
          attemptNumber: true
        }
      }),
      
      // Route efficiency
      prisma.route.aggregate({
        where: {
          date: { gte: startDate },
          status: 'COMPLETED'
        },
        _avg: {
          totalDistance: true,
          estimatedDuration: true,
          fuelEstimate: true
        }
      })
    ]);

    // Calculate on-time delivery rate
    const onTimeRate = totalDeliveries > 0 ? (onTimeDeliveries / totalDeliveries) * 100 : 0;

    // Get driver names for performance data
    const driverIds = driverPerformance.map(d => d.driverId);
    const drivers = await prisma.user.findMany({
      where: { id: { in: driverIds } },
      select: { id: true, name: true }
    });

    const driverPerformanceWithNames = driverPerformance.map(perf => {
      const driver = drivers.find(d => d.id === perf.driverId);
      return {
        driverId: perf.driverId,
        driverName: driver?.name || 'Unknown',
        deliveries: perf._count.id,
        avgAttempts: perf._avg.attemptNumber || 1
      };
    });

    res.json({
      metrics: {
        avgDeliveryTime: avgDeliveryTime._avg.attemptNumber || 1,
        onTimeDeliveryRate: Math.round(onTimeRate * 100) / 100,
        totalDeliveries,
        avgRouteDistance: routeEfficiency._avg.totalDistance || 0,
        avgRouteDuration: routeEfficiency._avg.estimatedDuration || 0,
        avgFuelConsumption: routeEfficiency._avg.fuelEstimate || 0
      },
      driverPerformance: driverPerformanceWithNames,
      period: {
        start: startDate.toISOString(),
        end: now.toISOString(),
        label: period
      }
    });

  } catch (error) {
    logger.error('Error fetching performance analytics', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// GET /api/analytics/trends - Get trend data
router.get('/trends', requirePermission('analytics.read'), async (req, res) => {
  try {
    const { period = '30d', metric = 'deliveries' } = req.query;
    
    const now = new Date();
    let startDate: Date;
    let groupBy: 'day' | 'week' | 'month';
    
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        groupBy = 'week';
        break;
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        groupBy = 'month';
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
    }

    // Generate trend data based on metric
    let trendData: any[] = [];
    
    if (metric === 'deliveries') {
      // Get daily delivery counts
      const deliveries = await prisma.delivery.findMany({
        where: {
          status: 'DELIVERED',
          deliveryDate: { gte: startDate }
        },
        select: {
          deliveryDate: true
        }
      });
      
      // Group by date
      const deliveryMap = new Map<string, number>();
      deliveries.forEach(delivery => {
        if (delivery.deliveryDate) {
          const dateKey = delivery.deliveryDate.toISOString().split('T')[0];
          deliveryMap.set(dateKey, (deliveryMap.get(dateKey) || 0) + 1);
        }
      });
      
      trendData = Array.from(deliveryMap.entries()).map(([date, count]) => ({
        date,
        value: count
      }));
    }

    res.json({
      metric,
      period: period as string,
      groupBy,
      data: trendData.sort((a, b) => a.date.localeCompare(b.date))
    });

  } catch (error) {
    logger.error('Error fetching trend analytics', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

export default router;
