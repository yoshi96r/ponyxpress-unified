import express, { Request, Response } from 'express';
import { Pool } from 'pg';
import { authenticateToken } from '../src/middleware/auth';

const router = express.Router();

// Initialize with database pool
export const createRidesRouter = (pool: Pool) => {
  
  /**
   * Request a new ride
   */
  router.post('/request', authenticateToken, async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;
    const { pickup, destination, stops, rideType } = req.body;

    try {
      // Calculate pricing
      const distance = calculateDistance(pickup, destination);
      const duration = estimateDuration(distance);
      const pricing = calculatePricing(distance, duration, rideType);

      // Create ride in database
      const query = `
        INSERT INTO rides (
          user_id, pickup_location, destination_location, stops,
          ride_type, status, pricing, created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
        RETURNING *
      `;

      const result = await pool.query(query, [
        userId,
        JSON.stringify(pickup),
        JSON.stringify(destination),
        JSON.stringify(stops || []),
        rideType,
        'searching',
        JSON.stringify(pricing)
      ]);

      const ride = result.rows[0];

      // Find available drivers
      const availableDrivers = await findNearbyDrivers(pickup, rideType);

      if (availableDrivers.length > 0) {
        // Match with closest driver
        const driver = availableDrivers[0];
        
        await pool.query(
          'UPDATE rides SET driver_id = $1, status = $2, estimated_arrival = $3 WHERE id = $4',
          [driver.id, 'matched', '3 min', ride.id]
        );

        // Notify driver via WebSocket
        // io.to(driver.id).emit('ride:request', { rideId: ride.id });

        res.json({
          success: true,
          ride: {
            ...ride,
            driver,
            status: 'matched',
            estimatedArrival: '3 min'
          }
        });
      } else {
        res.json({
          success: true,
          ride,
          message: 'Searching for drivers...'
        });
      }

    } catch (error) {
      console.error('Error requesting ride:', error);
      res.status(500).json({ error: 'Failed to request ride' });
    }
  });

  /**
   * Get ride details
   */
  router.get('/:id', authenticateToken, async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    try {
      const query = `
        SELECT r.*, 
               json_build_object(
                 'id', d.id,
                 'name', d.name,
                 'rating', d.rating,
                 'vehicle', d.vehicle,
                 'location', d.current_location,
                 'photo', d.photo_url
               ) as driver
        FROM rides r
        LEFT JOIN drivers d ON r.driver_id = d.id
        WHERE r.id = $1 AND (r.user_id = $2 OR r.driver_id = $2)
      `;

      const result = await pool.query(query, [id, userId]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Ride not found' });
      }

      res.json({ ride: result.rows[0] });

    } catch (error) {
      console.error('Error fetching ride:', error);
      res.status(500).json({ error: 'Failed to fetch ride' });
    }
  });

  /**
   * Update ride status
   */
  router.put('/:id/status', authenticateToken, async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    const userId = (req as any).user.userId;

    try {
      const query = `
        UPDATE rides 
        SET status = $1, 
            updated_at = NOW(),
            ${status === 'in-progress' ? 'start_time = NOW(),' : ''}
            ${status === 'completed' ? 'end_time = NOW(),' : ''}
        WHERE id = $2 AND (user_id = $3 OR driver_id = $3)
        RETURNING *
      `;

      const result = await pool.query(query, [status, id, userId]);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Ride not found' });
      }

      // Notify other party via WebSocket
      // io.to(rideId).emit('ride:status_changed', { status });

      res.json({ ride: result.rows[0] });

    } catch (error) {
      console.error('Error updating ride status:', error);
      res.status(500).json({ error: 'Failed to update ride status' });
    }
  });

  /**
   * Cancel ride
   */
  router.post('/:id/cancel', authenticateToken, async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    try {
      // Get ride details
      const rideResult = await pool.query(
        'SELECT * FROM rides WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (rideResult.rows.length === 0) {
        return res.status(404).json({ error: 'Ride not found' });
      }

      const ride = rideResult.rows[0];

      // Calculate cancellation fee
      let cancellationFee = 0;
      if (ride.status === 'matched' || ride.status === 'arriving') {
        cancellationFee = 5.00;
      }

      // Update ride status
      await pool.query(
        'UPDATE rides SET status = $1, cancellation_fee = $2, updated_at = NOW() WHERE id = $3',
        ['cancelled', cancellationFee, id]
      );

      // Notify driver
      // io.to(ride.driver_id).emit('ride:cancelled', { rideId: id });

      res.json({
        success: true,
        cancellationFee,
        message: cancellationFee > 0 
          ? `Ride cancelled. Cancellation fee: $${cancellationFee.toFixed(2)}`
          : 'Ride cancelled successfully'
      });

    } catch (error) {
      console.error('Error cancelling ride:', error);
      res.status(500).json({ error: 'Failed to cancel ride' });
    }
  });

  /**
   * Rate completed ride
   */
  router.post('/:id/rate', authenticateToken, async (req: Request, res: Response) => {
    const { id } = req.params;
    const { rating, feedback } = req.body;
    const userId = (req as any).user.userId;

    try {
      // Verify ride is completed
      const rideResult = await pool.query(
        'SELECT * FROM rides WHERE id = $1 AND user_id = $2 AND status = $3',
        [id, userId, 'completed']
      );

      if (rideResult.rows.length === 0) {
        return res.status(404).json({ error: 'Completed ride not found' });
      }

      const ride = rideResult.rows[0];

      // Insert rating
      await pool.query(
        'INSERT INTO ride_ratings (ride_id, user_id, driver_id, rating, feedback, created_at) VALUES ($1, $2, $3, $4, $5, NOW())',
        [id, userId, ride.driver_id, rating, feedback]
      );

      // Update driver's average rating
      await pool.query(`
        UPDATE drivers 
        SET rating = (
          SELECT AVG(rating) 
          FROM ride_ratings 
          WHERE driver_id = $1
        )
        WHERE id = $1
      `, [ride.driver_id]);

      res.json({ success: true, message: 'Rating submitted successfully' });

    } catch (error) {
      console.error('Error rating ride:', error);
      res.status(500).json({ error: 'Failed to submit rating' });
    }
  });

  /**
   * Add tip to ride
   */
  router.post('/:id/tip', authenticateToken, async (req: Request, res: Response) => {
    const { id } = req.params;
    const { amount } = req.body;
    const userId = (req as any).user.userId;

    try {
      await pool.query(
        'UPDATE rides SET tip = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3',
        [amount, id, userId]
      );

      res.json({ success: true, message: `Tip of $${amount.toFixed(2)} added` });

    } catch (error) {
      console.error('Error adding tip:', error);
      res.status(500).json({ error: 'Failed to add tip' });
    }
  });

  /**
   * Get ride history
   */
  router.get('/history', authenticateToken, async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;
    const { limit = 20, offset = 0 } = req.query;

    try {
      const query = `
        SELECT r.*, 
               json_build_object(
                 'id', d.id,
                 'name', d.name,
                 'rating', d.rating,
                 'vehicle', d.vehicle,
                 'photo', d.photo_url
               ) as driver
        FROM rides r
        LEFT JOIN drivers d ON r.driver_id = d.id
        WHERE r.user_id = $1
        ORDER BY r.created_at DESC
        LIMIT $2 OFFSET $3
      `;

      const result = await pool.query(query, [userId, limit, offset]);

      res.json({ rides: result.rows });

    } catch (error) {
      console.error('Error fetching ride history:', error);
      res.status(500).json({ error: 'Failed to fetch ride history' });
    }
  });

  /**
   * Schedule a ride
   */
  router.post('/schedule', authenticateToken, async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;
    const { pickup, destination, scheduledTime, rideType } = req.body;

    try {
      const query = `
        INSERT INTO scheduled_rides (
          user_id, pickup_location, destination_location,
          scheduled_time, ride_type, status, created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, NOW())
        RETURNING *
      `;

      const result = await pool.query(query, [
        userId,
        JSON.stringify(pickup),
        JSON.stringify(destination),
        scheduledTime,
        rideType,
        'scheduled'
      ]);

      res.json({ success: true, scheduledRide: result.rows[0] });

    } catch (error) {
      console.error('Error scheduling ride:', error);
      res.status(500).json({ error: 'Failed to schedule ride' });
    }
  });

  return router;
};

// Helper functions
function calculateDistance(pickup: any, destination: any): number {
  // Haversine formula for distance calculation
  const R = 3959; // Earth's radius in miles
  const lat1 = pickup.latitude * Math.PI / 180;
  const lat2 = destination.latitude * Math.PI / 180;
  const dLat = (destination.latitude - pickup.latitude) * Math.PI / 180;
  const dLon = (destination.longitude - pickup.longitude) * Math.PI / 180;

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function estimateDuration(distance: number): number {
  // Estimate duration in minutes (assuming 30 mph average)
  return (distance / 30) * 60;
}

function calculatePricing(distance: number, duration: number, rideType: string) {
  let baseFare = 2.50;
  let perMile = 2.50;
  let perMinute = 0.35;

  if (rideType === 'premium') {
    baseFare = 5.00;
    perMile = 3.50;
    perMinute = 0.50;
  } else if (rideType === 'xl') {
    baseFare = 4.00;
    perMile = 3.00;
    perMinute = 0.45;
  }

  const rideFare = baseFare + (distance * perMile) + (duration * perMinute);
  const operatingCosts = rideFare * 0.03;
  const platformFee = operatingCosts + (rideFare * 0.0009);
  const driverEarnings = rideFare - platformFee;

  return {
    baseFare,
    distance,
    duration,
    surgeMultiplier: 1.0,
    rideFare,
    operatingCosts,
    platformFee,
    driverEarnings,
    total: rideFare
  };
}

async function findNearbyDrivers(pickup: any, rideType: string): Promise<any[]> {
  // This would query the database for available drivers
  // For now, return mock data
  return [];
}

export default createRidesRouter;

