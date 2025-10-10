/**
 * 💳 PAYMENT PROCESSING SYSTEM - Stripe Integration
 * ================================================
 */

const express = require('express');
const router = express.Router();

// Process Payment
router.post('/api/v1/payments/process', (req, res) => {
  const { card_number, amount, currency = 'usd', description } = req.body;
  
  if (!card_number || !amount) {
    return res.status(400).json({ success: false, error: 'Card number and amount required' });
  }
  
  const testCards = {"visa_success":"4242424242424242","visa_decline":"4000000000000002","mastercard_success":"5555555555554444","amex_success":"378282246310005"};
  const testAmounts = {"small_package":1299,"medium_package":2499,"large_package":4999,"express_delivery":7999};
  
  // Find card type
  let cardType = 'unknown';
  let cardStatus = 'decline';
  
  if (card_number === testCards.visa_success) {
    cardType = 'visa';
    cardStatus = 'success';
  } else if (card_number === testCards.visa_decline) {
    cardType = 'visa';
    cardStatus = 'decline';
  } else if (card_number === testCards.mastercard_success) {
    cardType = 'mastercard';
    cardStatus = 'success';
  } else if (card_number === testCards.amex_success) {
    cardType = 'amex';
    cardStatus = 'success';
  }
  
  // Find package type by amount
  const packageType = Object.keys(testAmounts).find(key => testAmounts[key] === amount) || 'custom';
  
  if (cardStatus === 'decline') {
    return res.status(402).json({
      success: false,
      error: 'Payment declined',
      decline_reason: 'insufficient_funds',
      card_type: cardType
    });
  }
  
  if (cardStatus === 'success') {
    res.json({
      success: true,
      data: {
        transaction_id: `txn_${Date.now()}`,
        amount: amount / 100,
        currency,
        card_type: cardType,
        package_type: packageType,
        status: 'completed',
        description: description || `Payment for ${packageType} package`,
        stripe_charge_id: `ch_${Date.now()}`,
        processed_at: new Date().toISOString(),
        receipt_url: `https://receipts.ponyxpress.com/txn_${Date.now()}`
      }
    });
  } else {
    res.status(400).json({
      success: false,
      error: 'Invalid card number',
      valid_test_cards: testCards
    });
  }
});

// Get Payment Methods
router.get('/api/v1/payments/methods', (req, res) => {
  const testCards = {"visa_success":"4242424242424242","visa_decline":"4000000000000002","mastercard_success":"5555555555554444","amex_success":"378282246310005"};
  const testAmounts = {"small_package":1299,"medium_package":2499,"large_package":4999,"express_delivery":7999};
  
  res.json({
    success: true,
    data: {
      test_cards: [
        { number: testCards.visa_success, type: 'visa', status: 'success', description: 'Visa - Success' },
        { number: testCards.visa_decline, type: 'visa', status: 'decline', description: 'Visa - Decline' },
        { number: testCards.mastercard_success, type: 'mastercard', status: 'success', description: 'MasterCard - Success' },
        { number: testCards.amex_success, type: 'amex', status: 'success', description: 'American Express - Success' }
      ],
      pricing_tiers: [
        { type: 'small_package', amount: testAmounts.small_package, description: '$12.99 - Small Package' },
        { type: 'medium_package', amount: testAmounts.medium_package, description: '$24.99 - Medium Package' },
        { type: 'large_package', amount: testAmounts.large_package, description: '$49.99 - Large Package' },
        { type: 'express_delivery', amount: testAmounts.express_delivery, description: '$79.99 - Express Delivery' }
      ],
      stripe_config: {
        publishable_key: 'pk_test_51234567890abcdefghijklmnopqrstuvwxyz',
        currency: 'usd',
        supported_countries: ['US', 'CA', 'UK']
      }
    }
  });
});

// Refund Payment
router.post('/api/v1/payments/refund', (req, res) => {
  const { transaction_id, amount, reason } = req.body;
  
  if (!transaction_id) {
    return res.status(400).json({ success: false, error: 'Transaction ID required' });
  }
  
  res.json({
    success: true,
    data: {
      refund_id: `re_${Date.now()}`,
      transaction_id,
      refund_amount: amount || 'full',
      reason: reason || 'requested_by_customer',
      status: 'succeeded',
      refund_method: 'original_payment_method',
      estimated_arrival: '5-10 business days',
      processed_at: new Date().toISOString()
    }
  });
});

// Stripe Webhook Handler
router.post('/api/v1/payments/webhook', (req, res) => {
  const { type, data } = req.body;
  
  console.log(`📧 Stripe webhook received: ${type}`);
  
  // Process different webhook types
  const webhookResponse = {
    payment_intent_succeeded: 'Payment completed successfully',
    payment_intent_payment_failed: 'Payment failed',
    charge_dispute_created: 'Dispute created for charge'
  };
  
  const message = webhookResponse[type] || 'Webhook received';
  
  res.json({
    success: true,
    webhook_type: type,
    message,
    processed_at: new Date().toISOString()
  });
});

// Payment Analytics
router.get('/api/v1/payments/analytics', (req, res) => {
  const { period = 'today' } = req.query;
  
  res.json({
    success: true,
    data: {
      period,
      total_transactions: 156,
      total_revenue: 8945.67,
      successful_payments: 148,
      failed_payments: 8,
      success_rate: 94.9,
      average_transaction_value: 57.34,
      top_payment_methods: [
        { type: 'visa', count: 89, percentage: 57.1 },
        { type: 'mastercard', count: 45, percentage: 28.8 },
        { type: 'amex', count: 22, percentage: 14.1 }
      ],
      revenue_by_package_type: {
        small_package: 1299 * 45,
        medium_package: 2499 * 67,
        large_package: 4999 * 32,
        express_delivery: 7999 * 12
      }
    }
  });
});

module.exports = router;
