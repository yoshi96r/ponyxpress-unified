# 🔧 Stripe Integration Setup Guide

## 📋 **OVERVIEW**

This guide walks you through setting up Stripe for your B2B SaaS subscriptions.

---

## 🚀 **STEP 1: CREATE STRIPE ACCOUNT**

1. Go to [https://stripe.com](https://stripe.com)
2. Click "Start now" or "Sign up"
3. Enter your email and create password
4. Complete business information
5. Verify your email

---

## 💳 **STEP 2: CREATE PRODUCTS & PRICES**

### **In Stripe Dashboard:**

1. Go to **Products** → **Add product**

### **Product 1: Starter Plan**
- **Name:** Starter Plan
- **Description:** Perfect for small operators (1-5 vehicles)
- **Pricing:**
  - **Price:** $99.00
  - **Billing period:** Monthly
  - **Currency:** USD
- Click **Save product**
- **Copy the Price ID** (starts with `price_...`)

### **Product 2: Professional Plan**
- **Name:** Professional Plan
- **Description:** Ideal for growing fleets (6-25 vehicles)
- **Pricing:**
  - **Price:** $299.00
  - **Billing period:** Monthly
  - **Currency:** USD
- Click **Save product**
- **Copy the Price ID**

### **Product 3: Enterprise Plan**
- **Name:** Enterprise Plan
- **Description:** For large operators (26-100 vehicles)
- **Pricing:**
  - **Price:** $799.00
  - **Billing period:** Monthly
  - **Currency:** USD
- Click **Save product**
- **Copy the Price ID**

### **Product 4: Custom Plan**
- **Name:** Custom Plan
- **Description:** Enterprise fleets (100+ vehicles) - Contact sales
- **Pricing:**
  - **Price:** $0.00 (or custom)
  - **Billing period:** Monthly
  - **Currency:** USD
- Click **Save product**
- **Copy the Price ID**

---

## 🔑 **STEP 3: GET API KEYS**

### **Test Mode (for development):**

1. In Stripe Dashboard, click **Developers** → **API keys**
2. Find **Test mode** section
3. Copy:
   - **Publishable key** (starts with `pk_test_...`)
   - **Secret key** (starts with `sk_test_...`)

### **Live Mode (for production):**

1. Toggle to **Live mode** in top right
2. Copy:
   - **Publishable key** (starts with `pk_live_...`)
   - **Secret key** (starts with `sk_live_...`)

---

## 📝 **STEP 4: UPDATE ENVIRONMENT VARIABLES**

Create or update `.env` file in your backend directory:

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY_HERE
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_PUBLISHABLE_KEY_HERE

# Stripe Price IDs (from Step 2)
STRIPE_STARTER_PRICE_ID=price_YOUR_STARTER_PRICE_ID
STRIPE_PROFESSIONAL_PRICE_ID=price_YOUR_PROFESSIONAL_PRICE_ID
STRIPE_ENTERPRISE_PRICE_ID=price_YOUR_ENTERPRISE_PRICE_ID
STRIPE_CUSTOM_PRICE_ID=price_YOUR_CUSTOM_PRICE_ID

# Stripe Webhook Secret (we'll add this in Step 5)
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET
```

---

## 🔔 **STEP 5: SET UP WEBHOOKS**

Webhooks notify your app when events happen in Stripe (payments, subscription changes, etc.)

### **For Local Development:**

1. Install Stripe CLI:
   ```bash
   # macOS
   brew install stripe/stripe-cli/stripe
   
   # Linux
   wget https://github.com/stripe/stripe-cli/releases/download/v1.19.4/stripe_1.19.4_linux_x86_64.tar.gz
   tar -xvf stripe_1.19.4_linux_x86_64.tar.gz
   sudo mv stripe /usr/local/bin/
   ```

2. Login to Stripe:
   ```bash
   stripe login
   ```

3. Forward webhooks to your local server:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

4. Copy the webhook signing secret (starts with `whsec_...`)

### **For Production:**

1. In Stripe Dashboard, go to **Developers** → **Webhooks**
2. Click **Add endpoint**
3. Enter your endpoint URL:
   ```
   https://yourdomain.com/api/webhooks/stripe
   ```
4. Select events to listen for:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Click **Add endpoint**
6. Copy the **Signing secret** (starts with `whsec_...`)
7. Add to `.env` file

---

## 🧪 **STEP 6: TEST THE INTEGRATION**

### **Test Card Numbers:**

Stripe provides test cards for development:

**Successful Payment:**
- Card: `4242 4242 4242 4242`
- Expiry: Any future date (e.g., `12/34`)
- CVC: Any 3 digits (e.g., `123`)
- ZIP: Any 5 digits (e.g., `12345`)

**Payment Requires Authentication:**
- Card: `4000 0025 0000 3155`

**Payment Declined:**
- Card: `4000 0000 0000 9995`

### **Test Subscription Flow:**

1. Register a test company:
   ```bash
   curl -X POST http://localhost:3000/api/companies/register \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Test Taxi Company",
       "slug": "test-taxi",
       "email": "admin@testtaxi.com",
       "plan_tier": "professional",
       "billing_email": "billing@testtaxi.com"
     }'
   ```

2. Subscribe the company:
   ```bash
   curl -X POST http://localhost:3000/api/companies/{company_id}/subscribe \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -d '{
       "payment_method_id": "pm_card_visa"
     }'
   ```

3. Check Stripe Dashboard to see the subscription

---

## 📊 **STEP 7: MONITOR SUBSCRIPTIONS**

### **In Stripe Dashboard:**

1. **Customers** - View all your B2B customers
2. **Subscriptions** - See active/cancelled subscriptions
3. **Payments** - Track successful/failed payments
4. **Invoices** - View all invoices
5. **Revenue** - See revenue analytics

---

## 🔒 **SECURITY BEST PRACTICES**

### **1. Never Expose Secret Keys**
- ❌ Don't commit `.env` to git
- ❌ Don't use secret keys in frontend
- ✅ Use environment variables
- ✅ Use `.gitignore` for `.env`

### **2. Verify Webhook Signatures**
```typescript
// Always verify webhooks
const sig = req.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(
  req.body,
  sig,
  process.env.STRIPE_WEBHOOK_SECRET
);
```

### **3. Use Test Mode for Development**
- Always use test keys during development
- Only switch to live mode when ready for production

---

## 💰 **PRICING STRATEGY TIPS**

### **Annual Pricing (Optional):**

Offer 2 months free for annual subscriptions:

- **Starter:** $990/year (save $198)
- **Professional:** $2,990/year (save $598)
- **Enterprise:** $7,990/year (save $1,598)

To add annual pricing:
1. Go to each product in Stripe
2. Click **Add another price**
3. Set billing period to **Yearly**
4. Set price (monthly × 10)

---

## 🎯 **NEXT STEPS**

After Stripe is set up:

1. ✅ Test subscription creation
2. ✅ Test subscription updates (upgrade/downgrade)
3. ✅ Test subscription cancellation
4. ✅ Test webhook events
5. ✅ Test failed payments
6. ✅ Build customer portal for managing subscriptions

---

## 🆘 **TROUBLESHOOTING**

### **"No such price" error:**
- Make sure you copied the correct Price ID from Stripe
- Check that you're using the right mode (test vs live)

### **Webhook not receiving events:**
- Check that webhook URL is correct
- Verify webhook secret is correct
- Make sure endpoint is publicly accessible (for production)

### **Payment fails:**
- Check that you're using test card numbers in test mode
- Verify payment method is attached to customer
- Check Stripe logs for detailed error

---

## 📚 **RESOURCES**

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)

---

## ✅ **CHECKLIST**

- [ ] Created Stripe account
- [ ] Created 4 products (Starter, Professional, Enterprise, Custom)
- [ ] Copied all Price IDs
- [ ] Got API keys (test mode)
- [ ] Updated `.env` file
- [ ] Set up webhooks
- [ ] Tested subscription creation
- [ ] Tested with test cards
- [ ] Verified webhooks working

**Once all checked, you're ready to accept B2B subscriptions! 🎉**

