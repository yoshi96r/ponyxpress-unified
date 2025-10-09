// Stripe Payment Integration Service
import { loadStripe } from '@stripe/stripe-js';

class PaymentService {
  constructor() {
    this.stripe = null;
    this.elements = null;
    this.isInitialized = false;
  }

  // Initialize Stripe
  async initialize() {
    if (this.isInitialized) return;

    try {
      const publishableKey = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
      if (!publishableKey) {
        throw new Error('Stripe publishable key not found');
      }

      this.stripe = await loadStripe(publishableKey);
      this.isInitialized = true;
    } catch (error) {
      console.error('Stripe initialization error:', error);
      throw error;
    }
  }

  // Create payment intent
  async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    try {
      const response = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({
          amount: Math.round(amount * 100), // Convert to cents
          currency,
          metadata,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment intent');
      }

      const { clientSecret, paymentIntentId } = await response.json();
      return { clientSecret, paymentIntentId };
    } catch (error) {
      console.error('Create payment intent error:', error);
      throw error;
    }
  }

  // Confirm payment with card element
  async confirmPayment(clientSecret, cardElement, billingDetails = {}) {
    if (!this.stripe) {
      throw new Error('Stripe not initialized');
    }

    try {
      const { error, paymentIntent } = await this.stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: billingDetails,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      return paymentIntent;
    } catch (error) {
      console.error('Confirm payment error:', error);
      throw error;
    }
  }

  // Create setup intent for saving payment methods
  async createSetupIntent(customerId) {
    try {
      const response = await fetch('/api/payments/create-setup-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ customerId }),
      });

      if (!response.ok) {
        throw new Error('Failed to create setup intent');
      }

      const { clientSecret } = await response.json();
      return clientSecret;
    } catch (error) {
      console.error('Create setup intent error:', error);
      throw error;
    }
  }

  // Confirm setup intent to save payment method
  async confirmSetupIntent(clientSecret, cardElement, billingDetails = {}) {
    if (!this.stripe) {
      throw new Error('Stripe not initialized');
    }

    try {
      const { error, setupIntent } = await this.stripe.confirmCardSetup(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: billingDetails,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      return setupIntent;
    } catch (error) {
      console.error('Confirm setup intent error:', error);
      throw error;
    }
  }

  // Get saved payment methods
  async getPaymentMethods() {
    try {
      const response = await fetch('/api/payments/payment-methods', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch payment methods');
      }

      return await response.json();
    } catch (error) {
      console.error('Get payment methods error:', error);
      throw error;
    }
  }

  // Delete payment method
  async deletePaymentMethod(paymentMethodId) {
    try {
      const response = await fetch(`/api/payments/payment-methods/${paymentMethodId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete payment method');
      }

      return await response.json();
    } catch (error) {
      console.error('Delete payment method error:', error);
      throw error;
    }
  }

  // Set default payment method
  async setDefaultPaymentMethod(paymentMethodId) {
    try {
      const response = await fetch('/api/payments/default-payment-method', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ paymentMethodId }),
      });

      if (!response.ok) {
        throw new Error('Failed to set default payment method');
      }

      return await response.json();
    } catch (error) {
      console.error('Set default payment method error:', error);
      throw error;
    }
  }

  // Process refund
  async processRefund(paymentIntentId, amount = null, reason = 'requested_by_customer') {
    try {
      const response = await fetch('/api/payments/refund', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({
          paymentIntentId,
          amount: amount ? Math.round(amount * 100) : null, // Convert to cents if specified
          reason,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to process refund');
      }

      return await response.json();
    } catch (error) {
      console.error('Process refund error:', error);
      throw error;
    }
  }

  // Create Stripe Elements
  createElements(options = {}) {
    if (!this.stripe) {
      throw new Error('Stripe not initialized');
    }

    const defaultOptions = {
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary: '#007AFF',
          colorBackground: '#ffffff',
          colorText: '#1a1a1a',
          colorDanger: '#df1b41',
          fontFamily: 'system-ui, sans-serif',
          spacingUnit: '4px',
          borderRadius: '8px',
        },
      },
      ...options,
    };

    this.elements = this.stripe.elements(defaultOptions);
    return this.elements;
  }

  // Create card element
  createCardElement(options = {}) {
    if (!this.elements) {
      this.createElements();
    }

    const defaultOptions = {
      style: {
        base: {
          fontSize: '16px',
          color: '#1a1a1a',
          '::placeholder': {
            color: '#aab7c4',
          },
        },
        invalid: {
          color: '#df1b41',
          iconColor: '#df1b41',
        },
      },
      hidePostalCode: false,
      ...options,
    };

    return this.elements.create('card', defaultOptions);
  }

  // Validate card element
  async validateCard(cardElement) {
    if (!cardElement) {
      throw new Error('Card element not provided');
    }

    try {
      const { error } = await cardElement.createToken();
      return !error;
    } catch (error) {
      console.error('Card validation error:', error);
      return false;
    }
  }

  // Format currency
  formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount);
  }

  // Get card brand icon
  getCardBrandIcon(brand) {
    const icons = {
      visa: '💳',
      mastercard: '💳',
      amex: '💳',
      discover: '💳',
      diners: '💳',
      jcb: '💳',
      unionpay: '💳',
      unknown: '💳',
    };

    return icons[brand] || icons.unknown;
  }

  // Cleanup
  destroy() {
    if (this.elements) {
      this.elements = null;
    }
    this.stripe = null;
    this.isInitialized = false;
  }
}

// Create singleton instance
const paymentService = new PaymentService();

export default paymentService;
