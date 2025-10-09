# ✅ Complete Setup Checklist

## 🎯 **YOUR HYBRID RIDESHARE PLATFORM SETUP**

Follow this checklist to get your B2B + Consumer rideshare platform up and running.

---

## 📋 **PHASE 1: DATABASE SETUP** (30 minutes)

### **Step 1: Run Migration**
- [ ] Open terminal in project directory
- [ ] Run migration command:
  ```bash
  # If PostgreSQL is running locally
  psql -U postgres -d ponyxpress -f backend/migrations/007_create_b2b_saas_tables.sql
  
  # OR with sudo
  sudo -u postgres psql -d ponyxpress -f backend/migrations/007_create_b2b_saas_tables.sql
  ```
- [ ] Verify tables created:
  ```sql
  \dt  -- List all tables
  SELECT * FROM pricing_plans;  -- Should show 4 plans
  ```

### **Step 2: Verify Database Schema**
- [ ] Check `companies` table exists
- [ ] Check `pricing_plans` table has 4 tiers
- [ ] Check `drivers` table has `driver_type` column
- [ ] Check `rides` table has `commission_rate` column
- [ ] Check views created (`company_dashboard_stats`, `revenue_breakdown`)

---

## 💳 **PHASE 2: STRIPE SETUP** (45 minutes)

### **Step 1: Create Stripe Account**
- [ ] Go to [stripe.com](https://stripe.com)
- [ ] Sign up for account
- [ ] Complete business verification
- [ ] Verify email address

### **Step 2: Create Products**
- [ ] Create "Starter Plan" ($99/month)
- [ ] Create "Professional Plan" ($299/month)
- [ ] Create "Enterprise Plan" ($799/month)
- [ ] Create "Custom Plan" (contact sales)
- [ ] Copy all 4 Price IDs

### **Step 3: Get API Keys**
- [ ] Get Test Publishable Key (`pk_test_...`)
- [ ] Get Test Secret Key (`sk_test_...`)
- [ ] Save keys securely

### **Step 4: Configure Environment**
- [ ] Create `.env` file in backend directory
- [ ] Add Stripe keys
- [ ] Add Price IDs
- [ ] Add webhook secret (after Step 5)

### **Step 5: Set Up Webhooks**
- [ ] Install Stripe CLI (for local dev)
- [ ] Run `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
- [ ] Copy webhook secret
- [ ] Add to `.env` file

**See `STRIPE_SETUP_GUIDE.md` for detailed instructions**

---

## 🔧 **PHASE 3: BACKEND SETUP** (1 hour)

### **Step 1: Install Dependencies**
- [ ] Install Stripe SDK:
  ```bash
  cd backend
  npm install stripe
  # or
  bun add stripe
  ```
- [ ] Install validation library:
  ```bash
  npm install express-validator
  # or
  bun add express-validator
  ```

### **Step 2: Configure Routes**
- [ ] Add companies routes to main app
- [ ] Add drivers routes to main app
- [ ] Add pricing routes to main app
- [ ] Add webhook endpoint

**Example in `backend/index.ts`:**
```typescript
import companiesRouter from './routes/companies';
import driversRouter from './routes/drivers';
import pricingRouter from './routes/pricing';

app.use('/api', companiesRouter);
app.use('/api', driversRouter);
app.use('/api', pricingRouter);
```

### **Step 3: Test API Endpoints**
- [ ] Test `GET /api/pricing-plans`
- [ ] Test `POST /api/companies/register`
- [ ] Test `POST /api/drivers/register/independent`
- [ ] Test commission calculations

---

## 🎨 **PHASE 4: FRONTEND SETUP** (2 hours)

### **Step 1: Deploy Landing Page**
- [ ] Copy `frontend/pages/b2b-landing.html` to web server
- [ ] Update contact email
- [ ] Update company name/branding
- [ ] Test on mobile devices
- [ ] Deploy to production URL

### **Step 2: Create Company Registration Form**
- [ ] Build registration form
- [ ] Integrate with `/api/companies/register`
- [ ] Add form validation
- [ ] Add success/error messages

### **Step 3: Create Driver Registration Forms**
- [ ] Build independent driver signup
- [ ] Build company driver signup
- [ ] Add vehicle/license info forms
- [ ] Test both flows

### **Step 4: Build Admin Dashboard** (Optional for MVP)
- [ ] Company overview page
- [ ] Driver management page
- [ ] Analytics dashboard
- [ ] Settings page

---

## 🧪 **PHASE 5: TESTING** (2 hours)

### **Test B2B Flow:**
- [ ] Register test company
- [ ] Subscribe with test card (`4242 4242 4242 4242`)
- [ ] Add driver to company
- [ ] Create test ride
- [ ] Verify commission = 0%
- [ ] Check Stripe dashboard

### **Test 1099 Flow:**
- [ ] Register independent driver
- [ ] Approve driver
- [ ] Create test ride
- [ ] Verify commission = 9%
- [ ] Check driver earnings

### **Test Commission Calculations:**
```bash
# Test ride: $20
# Company driver: $0 fee, $20 earnings
# Independent driver: $1.80 fee, $18.20 earnings
```

### **Test Stripe Webhooks:**
- [ ] Test subscription created
- [ ] Test payment succeeded
- [ ] Test payment failed
- [ ] Test subscription cancelled

---

## 🚀 **PHASE 6: LAUNCH PREPARATION** (1 day)

### **Step 1: Production Environment**
- [ ] Set up production database
- [ ] Run migrations on production
- [ ] Switch Stripe to live mode
- [ ] Update environment variables
- [ ] Set up production webhooks

### **Step 2: Security**
- [ ] Add authentication middleware
- [ ] Add rate limiting
- [ ] Add input validation
- [ ] Add CORS configuration
- [ ] Add HTTPS/SSL

### **Step 3: Monitoring**
- [ ] Set up error logging
- [ ] Set up analytics
- [ ] Set up uptime monitoring
- [ ] Set up Stripe dashboard alerts

### **Step 4: Documentation**
- [ ] Create API documentation
- [ ] Create user guides
- [ ] Create admin guides
- [ ] Create FAQ

---

## 📞 **PHASE 7: SALES & MARKETING** (Ongoing)

### **Step 1: Prepare Sales Materials**
- [ ] Create sales deck/presentation
- [ ] Create demo video
- [ ] Create case studies
- [ ] Create pricing sheet

### **Step 2: Build Lead List**
- [ ] Google: "taxi service [your city]"
- [ ] Google: "limousine service [your city]"
- [ ] Google: "party bus rental [your city]"
- [ ] Create spreadsheet with 50+ companies

### **Step 3: Outreach**
- [ ] Call 10 companies per day
- [ ] Send follow-up emails
- [ ] Book demo calls
- [ ] Close first customer

### **Step 4: Driver Recruitment** (After B2B launch)
- [ ] Post on Craigslist
- [ ] Post in Facebook groups
- [ ] Create referral program
- [ ] Recruit first 20 drivers

---

## 📊 **SUCCESS METRICS**

### **Week 1:**
- [ ] Database set up
- [ ] Stripe configured
- [ ] API working
- [ ] Landing page live

### **Week 2:**
- [ ] First test company registered
- [ ] First test subscription
- [ ] All endpoints tested
- [ ] Ready for beta

### **Week 3-4:**
- [ ] 5 beta companies signed up
- [ ] $500-$1,500 MRR
- [ ] Feedback collected
- [ ] Bugs fixed

### **Month 2:**
- [ ] 10-20 companies
- [ ] $2,000-$6,000 MRR
- [ ] Add 1099 driver support
- [ ] First independent drivers

### **Month 3:**
- [ ] 20-30 companies
- [ ] 50+ independent drivers
- [ ] $6,000-$10,000 MRR
- [ ] Expand to new city

---

## 🎯 **QUICK START (Minimum Viable Product)**

If you want to launch FAST, focus on these essentials:

### **MVP Checklist (1 week):**
- [ ] Run database migration
- [ ] Set up Stripe (test mode)
- [ ] Deploy landing page
- [ ] Build company registration
- [ ] Build basic admin dashboard
- [ ] Test with 1 company
- [ ] Call 10 companies
- [ ] Sign first customer

**Everything else can be added later!**

---

## 🆘 **TROUBLESHOOTING**

### **Database Issues:**
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL
sudo systemctl start postgresql

# Connect to database
psql -U postgres -d ponyxpress
```

### **Stripe Issues:**
- Check API keys are correct
- Verify you're in test mode
- Check webhook secret is set
- Review Stripe logs

### **API Issues:**
- Check server is running
- Verify routes are registered
- Check environment variables
- Review server logs

---

## 📚 **DOCUMENTATION REFERENCE**

- **Business Model:** `HYBRID_BUSINESS_MODEL.md`
- **Implementation:** `HYBRID_IMPLEMENTATION_GUIDE.md`
- **Stripe Setup:** `STRIPE_SETUP_GUIDE.md`
- **Quick Start:** `START_HERE_HYBRID_MODEL.md`

---

## ✅ **FINAL CHECKLIST**

Before launching to customers:

- [ ] Database migrated and tested
- [ ] Stripe configured (test mode)
- [ ] All API endpoints working
- [ ] Landing page deployed
- [ ] Registration forms working
- [ ] Commission calculations correct
- [ ] Webhooks receiving events
- [ ] Test company subscribed successfully
- [ ] Test driver added successfully
- [ ] Test ride completed successfully
- [ ] Ready to call first customer

---

## 🎉 **YOU'RE READY TO LAUNCH!**

Once you've completed this checklist, you're ready to:
1. Call your first taxi/limo company
2. Sign them up for a free trial
3. Get them using the platform
4. Collect feedback
5. Iterate and improve
6. Scale to more customers

**Start with the MVP checklist and launch in 1 week! 🚀**

