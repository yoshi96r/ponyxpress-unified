import { Router } from 'express';
import { db } from '../db';

const router = Router();

/**
 * GET /api/pricing-plans
 * Get all active pricing plans (public endpoint)
 */
router.get('/pricing-plans', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM pricing_plans 
       WHERE is_active = true 
       ORDER BY sort_order ASC`
    );

    res.json({ plans: result.rows });
  } catch (error) {
    console.error('Error fetching pricing plans:', error);
    res.status(500).json({ error: 'Failed to fetch pricing plans' });
  }
});

/**
 * GET /api/pricing-plans/:tier
 * Get specific pricing plan details (public endpoint)
 */
router.get('/pricing-plans/:tier', async (req, res) => {
  try {
    const { tier } = req.params;

    const result = await db.query(
      'SELECT * FROM pricing_plans WHERE tier = $1 AND is_active = true',
      [tier]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pricing plan not found' });
    }

    res.json({ plan: result.rows[0] });
  } catch (error) {
    console.error('Error fetching pricing plan:', error);
    res.status(500).json({ error: 'Failed to fetch pricing plan' });
  }
});

/**
 * GET /api/pricing-comparison
 * Get pricing comparison data (public endpoint)
 */
router.get('/pricing-comparison', async (req, res) => {
  try {
    const plans = await db.query(
      `SELECT tier, name, monthly_price, annual_price, max_drivers, features
       FROM pricing_plans 
       WHERE is_active = true 
       ORDER BY sort_order ASC`
    );

    // Format for comparison table
    const comparison = {
      plans: plans.rows,
      features: [
        {
          name: 'Unlimited Rides',
          starter: true,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Mobile Apps (iOS & Android)',
          starter: true,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Real-time GPS Tracking',
          starter: true,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Payment Processing',
          starter: true,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Basic Analytics',
          starter: true,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Email Support',
          starter: true,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Advanced Dispatch',
          starter: false,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Multi-Stop Rides',
          starter: false,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Scheduled Rides',
          starter: false,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Corporate Accounts',
          starter: false,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Custom Branding',
          starter: false,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Priority Support',
          starter: false,
          professional: true,
          enterprise: true,
          custom: true,
        },
        {
          name: 'White-Label App',
          starter: false,
          professional: false,
          enterprise: true,
          custom: true,
        },
        {
          name: 'API Access',
          starter: false,
          professional: false,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Custom Integrations',
          starter: false,
          professional: false,
          enterprise: true,
          custom: true,
        },
        {
          name: '24/7 Support',
          starter: false,
          professional: false,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Dedicated Account Manager',
          starter: false,
          professional: false,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Multi-Location Support',
          starter: false,
          professional: false,
          enterprise: true,
          custom: true,
        },
        {
          name: 'Custom Domain',
          starter: false,
          professional: false,
          enterprise: true,
          custom: true,
        },
        {
          name: 'SSO (Single Sign-On)',
          starter: false,
          professional: false,
          enterprise: true,
          custom: true,
        },
        {
          name: 'On-Premise Option',
          starter: false,
          professional: false,
          enterprise: false,
          custom: true,
        },
        {
          name: 'Custom Development',
          starter: false,
          professional: false,
          enterprise: false,
          custom: true,
        },
        {
          name: 'SLA Guarantee',
          starter: false,
          professional: false,
          enterprise: false,
          custom: true,
        },
      ],
    };

    res.json(comparison);
  } catch (error) {
    console.error('Error fetching pricing comparison:', error);
    res.status(500).json({ error: 'Failed to fetch pricing comparison' });
  }
});

/**
 * GET /api/commission-comparison
 * Compare commission rates with competitors (public endpoint)
 */
router.get('/commission-comparison', async (req, res) => {
  try {
    const { rideAmount = 20 } = req.query;
    const amount = parseFloat(rideAmount as string);

    const comparison = {
      rideAmount: amount,
      platforms: [
        {
          name: 'Uber/Lyft',
          commissionRate: 27.5,
          platformFee: Number((amount * 0.275).toFixed(2)),
          driverEarns: Number((amount * 0.725).toFixed(2)),
          driverKeeps: 72.5,
        },
        {
          name: 'Your Platform (1099 Drivers)',
          commissionRate: 9.0,
          platformFee: Number((amount * 0.09).toFixed(2)),
          driverEarns: Number((amount * 0.91).toFixed(2)),
          driverKeeps: 91.0,
        },
        {
          name: 'Your Platform (B2B Companies)',
          commissionRate: 0.0,
          platformFee: 0,
          driverEarns: amount,
          driverKeeps: 100.0,
          note: 'Company pays monthly subscription instead',
        },
      ],
      savings: {
        vs_uber: {
          amount: Number((amount * 0.91 - amount * 0.725).toFixed(2)),
          percentage: Number((((amount * 0.91 - amount * 0.725) / (amount * 0.725)) * 100).toFixed(2)),
        },
      },
    };

    res.json(comparison);
  } catch (error) {
    console.error('Error calculating commission comparison:', error);
    res.status(500).json({ error: 'Failed to calculate commission comparison' });
  }
});

export default router;

