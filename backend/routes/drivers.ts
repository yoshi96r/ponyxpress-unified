import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { db } from '../db';
import { authenticateToken } from '../src/middleware/auth';
import { DriverType } from '../services/commissionService';

const router = Router();

// ============================================================================
// INDEPENDENT DRIVER REGISTRATION (1099)
// ============================================================================

/**
 * POST /api/drivers/register/independent
 * Register as an independent 1099 driver
 */
router.post(
  '/register/independent',
  [
    body('user_id').isUUID().withMessage('Valid user ID required'),
    body('vehicle_make').notEmpty().withMessage('Vehicle make required'),
    body('vehicle_model').notEmpty().withMessage('Vehicle model required'),
    body('vehicle_year').isInt({ min: 2000, max: 2030 }).withMessage('Valid vehicle year required'),
    body('vehicle_color').notEmpty().withMessage('Vehicle color required'),
    body('license_plate').notEmpty().withMessage('License plate required'),
    body('license_number').notEmpty().withMessage('Driver license number required'),
    body('license_state').notEmpty().withMessage('License state required'),
    body('insurance_provider').notEmpty().withMessage('Insurance provider required'),
    body('insurance_policy_number').notEmpty().withMessage('Insurance policy number required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        user_id,
        vehicle_make,
        vehicle_model,
        vehicle_year,
        vehicle_color,
        license_plate,
        license_number,
        license_state,
        insurance_provider,
        insurance_policy_number,
      } = req.body;

      // Check if user already has a driver profile
      const existingDriver = await db.query(
        'SELECT id FROM drivers WHERE user_id = $1',
        [user_id]
      );

      if (existingDriver.rows.length > 0) {
        return res.status(400).json({ error: 'User already has a driver profile' });
      }

      // Create vehicle info object
      const vehicleInfo = {
        make: vehicle_make,
        model: vehicle_model,
        year: vehicle_year,
        color: vehicle_color,
        license_plate,
      };

      // Create license info object
      const licenseInfo = {
        number: license_number,
        state: license_state,
      };

      // Create insurance info object
      const insuranceInfo = {
        provider: insurance_provider,
        policy_number: insurance_policy_number,
      };

      // Create independent driver
      const result = await db.query(
        `INSERT INTO drivers (
          user_id, 
          driver_type, 
          company_id, 
          driver_status,
          vehicle_info,
          license_info,
          insurance_info,
          created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
        RETURNING *`,
        [
          user_id,
          DriverType.INDEPENDENT,
          null, // No company for independent drivers
          'pending', // Pending approval
          JSON.stringify(vehicleInfo),
          JSON.stringify(licenseInfo),
          JSON.stringify(insuranceInfo),
        ]
      );

      const driver = result.rows[0];

      res.status(201).json({
        message: 'Driver registration submitted successfully',
        driver,
        note: 'Your application is pending approval. You will be notified once approved.',
      });
    } catch (error) {
      console.error('Error registering independent driver:', error);
      res.status(500).json({ error: 'Failed to register driver' });
    }
  }
);

// ============================================================================
// DRIVER PROFILE MANAGEMENT
// ============================================================================

/**
 * GET /api/drivers/:id
 * Get driver profile
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT d.*, u.name, u.email, u.phone, c.name as company_name
       FROM drivers d
       JOIN users u ON d.user_id = u.id
       LEFT JOIN companies c ON d.company_id = c.id
       WHERE d.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({ driver: result.rows[0] });
  } catch (error) {
    console.error('Error fetching driver:', error);
    res.status(500).json({ error: 'Failed to fetch driver' });
  }
});

/**
 * PUT /api/drivers/:id
 * Update driver profile
 */
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { vehicle_info, license_info, insurance_info } = req.body;

    const updates: any = {};
    if (vehicle_info) updates.vehicle_info = JSON.stringify(vehicle_info);
    if (license_info) updates.license_info = JSON.stringify(license_info);
    if (insurance_info) updates.insurance_info = JSON.stringify(insurance_info);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    const fields = Object.keys(updates);
    const values = Object.values(updates);
    const setClause = fields.map((field, i) => `${field} = $${i + 2}`).join(', ');

    const result = await db.query(
      `UPDATE drivers SET ${setClause} WHERE id = $1 RETURNING *`,
      [id, ...values]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({ driver: result.rows[0] });
  } catch (error) {
    console.error('Error updating driver:', error);
    res.status(500).json({ error: 'Failed to update driver' });
  }
});

/**
 * GET /api/drivers/:id/earnings
 * Get driver earnings summary
 */
router.get('/:id/earnings', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    // Get driver info
    const driverResult = await db.query(
      'SELECT driver_type FROM drivers WHERE id = $1',
      [id]
    );

    if (driverResult.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    const driver = driverResult.rows[0];

    // Get earnings
    const earningsResult = await db.query(
      `SELECT 
        COUNT(*) as total_rides,
        SUM(final_amount) as total_fares,
        SUM(platform_fee) as total_fees,
        SUM(driver_earnings) as total_earnings,
        AVG(final_amount) as avg_fare,
        AVG(commission_rate) as avg_commission_rate
       FROM rides
       WHERE driver_id = $1
         AND status = 'completed'
         AND created_at >= NOW() - INTERVAL '${days} days'`,
      [id]
    );

    const earnings = earningsResult.rows[0];

    res.json({
      driver_type: driver.driver_type,
      period_days: days,
      earnings: {
        total_rides: parseInt(earnings.total_rides) || 0,
        total_fares: parseFloat(earnings.total_fares) || 0,
        total_fees: parseFloat(earnings.total_fees) || 0,
        total_earnings: parseFloat(earnings.total_earnings) || 0,
        avg_fare: parseFloat(earnings.avg_fare) || 0,
        avg_commission_rate: parseFloat(earnings.avg_commission_rate) || 0,
      },
    });
  } catch (error) {
    console.error('Error fetching driver earnings:', error);
    res.status(500).json({ error: 'Failed to fetch driver earnings' });
  }
});

/**
 * GET /api/drivers/:id/rides
 * Get driver ride history
 */
router.get('/:id/rides', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const result = await db.query(
      `SELECT 
        r.*,
        u.name as rider_name,
        u.phone as rider_phone
       FROM rides r
       JOIN users u ON r.rider_id = u.id
       WHERE r.driver_id = $1
       ORDER BY r.created_at DESC
       LIMIT $2 OFFSET $3`,
      [id, limit, offset]
    );

    res.json({ rides: result.rows });
  } catch (error) {
    console.error('Error fetching driver rides:', error);
    res.status(500).json({ error: 'Failed to fetch driver rides' });
  }
});

/**
 * POST /api/drivers/:id/approve
 * Approve a pending driver (admin only)
 */
router.post('/:id/approve', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `UPDATE drivers 
       SET driver_status = 'active'
       WHERE id = $1 AND driver_status = 'pending'
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found or already approved' });
    }

    res.json({
      message: 'Driver approved successfully',
      driver: result.rows[0],
    });
  } catch (error) {
    console.error('Error approving driver:', error);
    res.status(500).json({ error: 'Failed to approve driver' });
  }
});

/**
 * POST /api/drivers/:id/suspend
 * Suspend a driver (admin only)
 */
router.post('/:id/suspend', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const result = await db.query(
      `UPDATE drivers 
       SET driver_status = 'suspended'
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    res.json({
      message: 'Driver suspended successfully',
      driver: result.rows[0],
    });
  } catch (error) {
    console.error('Error suspending driver:', error);
    res.status(500).json({ error: 'Failed to suspend driver' });
  }
});

export default router;

