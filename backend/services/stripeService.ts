import Stripe from 'stripe';

// Initialize Stripe with your secret key (use placeholder if not set)
const stripeKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_key_not_configured';
const stripe = new Stripe(stripeKey, {
  apiVersion: '2024-11-20.acacia',
});

export class StripeService {
  
  /**
   * Create a new Stripe customer
   */
  async createCustomer(data: {
    email: string;
    name: string;
    metadata?: Record<string, string>;
  }): Promise<Stripe.Customer> {
    try {
      const customer = await stripe.customers.create({
        email: data.email,
        name: data.name,
        metadata: data.metadata || {},
      });
      
      return customer;
    } catch (error) {
      console.error('Error creating Stripe customer:', error);
      throw new Error('Failed to create Stripe customer');
    }
  }
  
  /**
   * Create a subscription for a customer
   */
  async createSubscription(
    customerId: string,
    planTier: string,
    paymentMethodId: string
  ): Promise<Stripe.Subscription> {
    try {
      // Attach payment method to customer
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });
      
      // Set as default payment method
      await stripe.customers.update(customerId, {
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });
      
      // Get price ID for plan tier
      const priceId = this.getPriceId(planTier);
      
      // Create subscription
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        trial_period_days: 0, // No trial if they're subscribing (trial already given)
        expand: ['latest_invoice.payment_intent'],
        metadata: {
          plan_tier: planTier,
        },
      });
      
      return subscription;
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw new Error('Failed to create subscription');
    }
  }
  
  /**
   * Update an existing subscription
   */
  async updateSubscription(
    subscriptionId: string,
    newPlanTier: string
  ): Promise<Stripe.Subscription> {
    try {
      // Get current subscription
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      
      // Get new price ID
      const newPriceId = this.getPriceId(newPlanTier);
      
      // Update subscription
      const updated = await stripe.subscriptions.update(subscriptionId, {
        items: [
          {
            id: subscription.items.data[0].id,
            price: newPriceId,
          },
        ],
        proration_behavior: 'always_invoice', // Charge/credit immediately
        metadata: {
          plan_tier: newPlanTier,
        },
      });
      
      return updated;
    } catch (error) {
      console.error('Error updating subscription:', error);
      throw new Error('Failed to update subscription');
    }
  }
  
  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    try {
      const subscription = await stripe.subscriptions.cancel(subscriptionId);
      return subscription;
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      throw new Error('Failed to cancel subscription');
    }
  }
  
  /**
   * Get price ID for a plan tier
   * You'll need to create these products/prices in Stripe dashboard first
   */
  private getPriceId(planTier: string): string {
    const priceIds: Record<string, string> = {
      starter: process.env.STRIPE_STARTER_PRICE_ID || 'price_starter',
      professional: process.env.STRIPE_PROFESSIONAL_PRICE_ID || 'price_professional',
      enterprise: process.env.STRIPE_ENTERPRISE_PRICE_ID || 'price_enterprise',
      custom: process.env.STRIPE_CUSTOM_PRICE_ID || 'price_custom',
    };
    
    const priceId = priceIds[planTier];
    if (!priceId) {
      throw new Error(`No price ID configured for plan tier: ${planTier}`);
    }
    
    return priceId;
  }
  
  /**
   * Handle Stripe webhook events
   */
  async handleWebhook(event: Stripe.Event): Promise<void> {
    try {
      switch (event.type) {
        case 'customer.subscription.created':
          await this.handleSubscriptionCreated(event.data.object as Stripe.Subscription);
          break;
          
        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
          break;
          
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
          break;
          
        case 'invoice.payment_succeeded':
          await this.handlePaymentSucceeded(event.data.object as Stripe.Invoice);
          break;
          
        case 'invoice.payment_failed':
          await this.handlePaymentFailed(event.data.object as Stripe.Invoice);
          break;
          
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (error) {
      console.error('Error handling webhook:', error);
      throw error;
    }
  }
  
  /**
   * Handle subscription created event
   */
  private async handleSubscriptionCreated(subscription: Stripe.Subscription): Promise<void> {
    console.log('Subscription created:', subscription.id);
    // Update database if needed
  }
  
  /**
   * Handle subscription updated event
   */
  private async handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
    console.log('Subscription updated:', subscription.id);
    // Update database with new subscription status
  }
  
  /**
   * Handle subscription deleted event
   */
  private async handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
    console.log('Subscription deleted:', subscription.id);
    // Mark subscription as cancelled in database
  }
  
  /**
   * Handle successful payment
   */
  private async handlePaymentSucceeded(invoice: Stripe.Invoice): Promise<void> {
    console.log('Payment succeeded for invoice:', invoice.id);
    // Record payment in database
  }
  
  /**
   * Handle failed payment
   */
  private async handlePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    console.log('Payment failed for invoice:', invoice.id);
    // Send notification to company admin
    // Update subscription status if needed
  }
  
  /**
   * Create a setup intent for saving payment method
   */
  async createSetupIntent(customerId: string): Promise<Stripe.SetupIntent> {
    try {
      const setupIntent = await stripe.setupIntents.create({
        customer: customerId,
        payment_method_types: ['card'],
      });
      
      return setupIntent;
    } catch (error) {
      console.error('Error creating setup intent:', error);
      throw new Error('Failed to create setup intent');
    }
  }
  
  /**
   * Get customer's payment methods
   */
  async getPaymentMethods(customerId: string): Promise<Stripe.PaymentMethod[]> {
    try {
      const paymentMethods = await stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });
      
      return paymentMethods.data;
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      throw new Error('Failed to fetch payment methods');
    }
  }
  
  /**
   * Get upcoming invoice for a customer
   */
  async getUpcomingInvoice(customerId: string): Promise<Stripe.Invoice | null> {
    try {
      const invoice = await stripe.invoices.retrieveUpcoming({
        customer: customerId,
      });
      
      return invoice;
    } catch (error) {
      // No upcoming invoice
      return null;
    }
  }
  
  /**
   * Get invoice history for a customer
   */
  async getInvoices(customerId: string, limit: number = 10): Promise<Stripe.Invoice[]> {
    try {
      const invoices = await stripe.invoices.list({
        customer: customerId,
        limit,
      });
      
      return invoices.data;
    } catch (error) {
      console.error('Error fetching invoices:', error);
      throw new Error('Failed to fetch invoices');
    }
  }
}

export default StripeService;

