import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { db } from '../db';
import { StripeService } from '../services/stripeService';
import { authenticateToken } from '../src/middleware/auth';

const router = Router();
const stripeService = new StripeService();

// ============================================================================
// COMPANY REGISTRATION & MANAGEMENT
// ============================================================================

/**
 * POST /api/companies/register
 * Register a new company (B2B customer)
 */
router.post(
  '/register',
  [
    body('name').notEmpty().withMessage('Company name is required'),
    body('slug').notEmpty().withMessage('Company slug is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').optional(),
    body('plan_tier').isIn(['starter', 'professional', 'enterprise', 'custom'])
      .withMessage('Invalid plan tier'),
    body('billing_email').isEmail().withMessage('Valid billing email is required'),
    body('address').optional(),
    body('city').optional(),
    body('state').optional(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        name,
        slug,
        email,
        phone,
        plan_tier,
        billing_email,
        address,
        city,
        state,
      } = req.body;

      // Check if slug is already taken
      const existingCompany = await db.query(
        'SELECT id FROM companies WHERE slug = $1',
        [slug]
      );

      if (existingCompany.rows.length > 0) {
        return res.status(400).json({ error: 'Company slug already taken' });
      }

      // Get pricing plan details
      const pricingPlan = await db.query(
        'SELECT * FROM pricing_plans WHERE tier = $1',
        [plan_tier]
      );

      if (pricingPlan.rows.length === 0) {
        return res.status(400).json({ error: 'Invalid pricing plan' });
      }

      const plan = pricingPlan.rows[0];

      // Create company
      const result = await db.query(
        `INSERT INTO companies (
          name, slug, email, phone, plan_tier, max_drivers, 
          monthly_price, billing_email, address, city, state,
          subscription_status, trial_ends_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW() + INTERVAL '14 days')
        RETURNING *`,
        [
          name,
          slug,
          email,
          phone,
          plan_tier,
          plan.max_drivers,
          plan.monthly_price,
          billing_email,
          address,
          city,
          state,
          'trial',
        ]
      );

      const company = result.rows[0];

      res.status(201).json({
        message: 'Company registered successfully',
        company,
        trial_days: 14,
      });
    } catch (error) {
      console.error('Error registering company:', error);
      res.status(500).json({ error: 'Failed to register company' });
    }
  }
);

/**
 * GET /api/companies/:id
 * Get company details
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM companies WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json({ company: result.rows[0] });
  } catch (error) {
    console.error('Error fetching company:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
});

/**
 * PUT /api/companies/:id
 * Update company details
 */
router.put(
  '/:id',
  authenticateToken,
  [
    param('id').isUUID().withMessage('Invalid company ID'),
    body('name').optional(),
    body('email').optional().isEmail(),
    body('phone').optional(),
    body('address').optional(),
    body('city').optional(),
    body('state').optional(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const updates = req.body;

      // Build dynamic update query
      const fields = Object.keys(updates);
      const values = Object.values(updates);
      const setClause = fields.map((field, i) => `${field} = $${i + 2}`).join(', ');

      const result = await db.query(
        `UPDATE companies SET ${setClause}, updated_at = NOW() WHERE id = $1 RETURNING *`,
        [id, ...values]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Company not found' });
      }

      res.json({ company: result.rows[0] });
    } catch (error) {
      console.error('Error updating company:', error);
      res.status(500).json({ error: 'Failed to update company' });
    }
  }
);

// ============================================================================
// SUBSCRIPTION MANAGEMENT
// ============================================================================

/**
 * POST /api/companies/:id/subscribe
 * Start a paid subscription (after trial)
 */
router.post(
  '/:id/subscribe',
  authenticateToken,
  [
    param('id').isUUID().withMessage('Invalid company ID'),
    body('payment_method_id').notEmpty().withMessage('Payment method required'),
  ],
  async (req, res) => {
    try {
      const { id } = req.params;
      const { payment_method_id } = req.body;

      // Get company
      const companyResult = await db.query(
        'SELECT * FROM companies WHERE id = $1',
        [id]
      );

      if (companyResult.rows.length === 0) {
        return res.status(404).json({ error: 'Company not found' });
      }

      const company = companyResult.rows[0];

      // Create or get Stripe customer
      let customerId = company.stripe_customer_id;
      if (!customerId) {
        const customer = await stripeService.createCustomer({
          email: company.billing_email,
          name: company.name,
          metadata: { company_id: company.id },
        });
        customerId = customer.id;
      }

      // Create subscription
      const subscription = await stripeService.createSubscription(
        customerId,
        company.plan_tier,
        payment_method_id
      );

      // Update company
      await db.query(
        `UPDATE companies SET 
          stripe_customer_id = $1,
          stripe_subscription_id = $2,
          subscription_status = $3,
          subscription_started_at = NOW(),
          updated_at = NOW()
        WHERE id = $4`,
        [customerId, subscription.id, 'active', id]
      );

      // Record subscription
      await db.query(
        `INSERT INTO company_subscriptions (
          company_id, plan_tier, amount, status, 
          stripe_subscription_id, current_period_start, current_period_end
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          id,
          company.plan_tier,
          company.monthly_price,
          'active',
          subscription.id,
          new Date(subscription.current_period_start * 1000),
          new Date(subscription.current_period_end * 1000),
        ]
      );

      res.json({
        message: 'Subscription activated successfully',
        subscription,
      });
    } catch (error) {
      console.error('Error creating subscription:', error);
      res.status(500).json({ error: 'Failed to create subscription' });
    }
  }
);

/**
 * PUT /api/companies/:id/subscription
 * Update subscription (upgrade/downgrade)
 */
router.put(
  '/:id/subscription',
  authenticateToken,
  [
    param('id').isUUID().withMessage('Invalid company ID'),
    body('new_plan_tier').isIn(['starter', 'professional', 'enterprise', 'custom'])
      .withMessage('Invalid plan tier'),
  ],
  async (req, res) => {
    try {
      const { id } = req.params;
      const { new_plan_tier } = req.body;

      // Get company
      const companyResult = await db.query(
        'SELECT * FROM companies WHERE id = $1',
        [id]
      );

      if (companyResult.rows.length === 0) {
        return res.status(404).json({ error: 'Company not found' });
      }

      const company = companyResult.rows[0];

      if (!company.stripe_subscription_id) {
        return res.status(400).json({ error: 'No active subscription' });
      }

      // Get new plan details
      const planResult = await db.query(
        'SELECT * FROM pricing_plans WHERE tier = $1',
        [new_plan_tier]
      );

      const newPlan = planResult.rows[0];

      // Update Stripe subscription
      const subscription = await stripeService.updateSubscription(
        company.stripe_subscription_id,
        new_plan_tier
      );

      // Update company
      await db.query(
        `UPDATE companies SET 
          plan_tier = $1,
          max_drivers = $2,
          monthly_price = $3,
          updated_at = NOW()
        WHERE id = $4`,
        [new_plan_tier, newPlan.max_drivers, newPlan.monthly_price, id]
      );

      res.json({
        message: 'Subscription updated successfully',
        subscription,
      });
    } catch (error) {
      console.error('Error updating subscription:', error);
      res.status(500).json({ error: 'Failed to update subscription' });
    }
  }
);

/**
 * POST /api/companies/:id/cancel
 * Cancel subscription
 */
router.post(
  '/:id/cancel',
  authenticateToken,
  param('id').isUUID().withMessage('Invalid company ID'),
  async (req, res) => {
    try {
      const { id } = req.params;

      // Get company
      const companyResult = await db.query(
        'SELECT * FROM companies WHERE id = $1',
        [id]
      );

      if (companyResult.rows.length === 0) {
        return res.status(404).json({ error: 'Company not found' });
      }

      const company = companyResult.rows[0];

      if (!company.stripe_subscription_id) {
        return res.status(400).json({ error: 'No active subscription' });
      }

      // Cancel Stripe subscription
      await stripeService.cancelSubscription(company.stripe_subscription_id);

      // Update company
      await db.query(
        `UPDATE companies SET 
          subscription_status = 'cancelled',
          updated_at = NOW()
        WHERE id = $1`,
        [id]
      );

      res.json({ message: 'Subscription cancelled successfully' });
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      res.status(500).json({ error: 'Failed to cancel subscription' });
    }
  }
);

// ============================================================================
// DRIVER MANAGEMENT (B2B)
// ============================================================================

/**
 * GET /api/companies/:id/drivers
 * Get all drivers for a company
 */
router.get('/:id/drivers', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT d.*, u.name, u.email, u.phone
       FROM drivers d
       JOIN users u ON d.user_id = u.id
       WHERE d.company_id = $1
       ORDER BY d.created_at DESC`,
      [id]
    );

    res.json({ drivers: result.rows });
  } catch (error) {
    console.error('Error fetching drivers:', error);
    res.status(500).json({ error: 'Failed to fetch drivers' });
  }
});

/**
 * POST /api/companies/:id/drivers
 * Add a driver to a company
 */
router.post(
  '/:id/drivers',
  authenticateToken,
  [
    param('id').isUUID().withMessage('Invalid company ID'),
    body('user_id').isUUID().withMessage('Valid user ID required'),
    body('employee_id').optional(),
    body('vehicle_info').optional(),
  ],
  async (req, res) => {
    try {
      const { id } = req.params;
      const { user_id, employee_id, vehicle_info } = req.body;

      // Check company exists and has capacity
      const companyResult = await db.query(
        'SELECT * FROM companies WHERE id = $1',
        [id]
      );

      if (companyResult.rows.length === 0) {
        return res.status(404).json({ error: 'Company not found' });
      }

      const company = companyResult.rows[0];

      // Count current active drivers
      const driverCountResult = await db.query(
        `SELECT COUNT(*) as count FROM drivers
         WHERE company_id = $1 AND driver_status = 'active'`,
        [id]
      );

      const currentDrivers = parseInt(driverCountResult.rows[0].count);

      if (currentDrivers >= company.max_drivers) {
        return res.status(400).json({
          error: `Company has reached maximum driver limit of ${company.max_drivers}`,
        });
      }

      // Create driver
      const result = await db.query(
        `INSERT INTO drivers (
          user_id, driver_type, company_id, employee_id,
          hire_date, driver_status, vehicle_info
        ) VALUES ($1, $2, $3, $4, NOW(), $5, $6)
        RETURNING *`,
        [user_id, 'company', id, employee_id, 'active', vehicle_info]
      );

      res.status(201).json({
        message: 'Driver added successfully',
        driver: result.rows[0],
      });
    } catch (error) {
      console.error('Error adding driver:', error);
      res.status(500).json({ error: 'Failed to add driver' });
    }
  }
);

/**
 * PUT /api/companies/:id/drivers/:driverId
 * Update a company driver
 */
router.put(
  '/:id/drivers/:driverId',
  authenticateToken,
  async (req, res) => {
    try {
      const { id, driverId } = req.params;
      const { employee_id, driver_status, vehicle_info } = req.body;

      const updates: any = {};
      if (employee_id !== undefined) updates.employee_id = employee_id;
      if (driver_status !== undefined) updates.driver_status = driver_status;
      if (vehicle_info !== undefined) updates.vehicle_info = vehicle_info;

      const fields = Object.keys(updates);
      const values = Object.values(updates);
      const setClause = fields.map((field, i) => `${field} = $${i + 3}`).join(', ');

      const result = await db.query(
        `UPDATE drivers SET ${setClause}
         WHERE id = $1 AND company_id = $2
         RETURNING *`,
        [driverId, id, ...values]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      res.json({ driver: result.rows[0] });
    } catch (error) {
      console.error('Error updating driver:', error);
      res.status(500).json({ error: 'Failed to update driver' });
    }
  }
);

/**
 * DELETE /api/companies/:id/drivers/:driverId
 * Remove a driver from a company
 */
router.delete(
  '/:id/drivers/:driverId',
  authenticateToken,
  async (req, res) => {
    try {
      const { id, driverId } = req.params;

      const result = await db.query(
        'DELETE FROM drivers WHERE id = $1 AND company_id = $2 RETURNING *',
        [driverId, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      res.json({ message: 'Driver removed successfully' });
    } catch (error) {
      console.error('Error removing driver:', error);
      res.status(500).json({ error: 'Failed to remove driver' });
    }
  }
);

// ============================================================================
// ANALYTICS & METRICS
// ============================================================================

/**
 * GET /api/companies/:id/analytics
 * Get company analytics
 */
router.get('/:id/analytics', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT * FROM company_dashboard_stats WHERE company_id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json({ analytics: result.rows[0] });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

/**
 * GET /api/companies/:id/metrics
 * Get historical metrics
 */
router.get('/:id/metrics', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    const result = await db.query(
      `SELECT * FROM company_metrics
       WHERE company_id = $1
       AND date >= CURRENT_DATE - INTERVAL '${days} days'
       ORDER BY date DESC`,
      [id]
    );

    res.json({ metrics: result.rows });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

export default router;

