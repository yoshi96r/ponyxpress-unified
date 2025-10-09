# 🚀 Quick Start Guide

## Get Your Hybrid Rideshare Platform Running in 30 Minutes

---

## ✅ **STEP 1: DATABASE SETUP** (5 minutes)

### Run the migration:

```bash
# Option 1: If you know your postgres password
psql -U postgres -d ponyxpress -f backend/migrations/007_create_b2b_saas_tables.sql

# Option 2: Using sudo
sudo -u postgres psql -d ponyxpress -f backend/migrations/007_create_b2b_saas_tables.sql

# Option 3: If database doesn't exist
sudo -u postgres createdb ponyxpress
sudo -u postgres psql -d ponyxpress -f backend/migrations/007_create_b2b_saas_tables.sql
```

### Verify it worked:

```bash
psql -U postgres -d ponyxpress -c "SELECT * FROM pricing_plans;"
```

You should see 4 plans: starter, professional, enterprise, custom

---

## ✅ **STEP 2: INSTALL DEPENDENCIES** (2 minutes)

```bash
cd backend
npm install
# Dependencies already installed: stripe, express-validator
```

---

## ✅ **STEP 3: CONFIGURE ENVIRONMENT** (5 minutes)

### Copy the example file:

```bash
cp backend/.env.example backend/.env
```

### Edit `backend/.env` and update:

```bash
# Required for basic functionality
DATABASE_URL="postgresql://postgres:password@localhost:5432/ponyxpress"
JWT_SECRET="your-secret-key-here"
PORT=3001

# Add these for Stripe (get from stripe.com after signup)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_STARTER_PRICE_ID="price_..."
STRIPE_PROFESSIONAL_PRICE_ID="price_..."
STRIPE_ENTERPRISE_PRICE_ID="price_..."
STRIPE_CUSTOM_PRICE_ID="price_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

**Note:** You can skip Stripe for now and add it later. The API will work without it.

---

## ✅ **STEP 4: START THE SERVER** (1 minute)

```bash
cd backend
npm run dev
# or
npm start
```

You should see:
```
Server running on port 3001
Database connected
```

---

## ✅ **STEP 5: TEST THE API** (5 minutes)

### Test pricing endpoint (no auth required):

```bash
curl http://localhost:3001/api/pricing/pricing-plans
```

You should see the 4 pricing plans!

### Test company registration:

```bash
curl -X POST http://localhost:3001/api/companies/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Taxi Company",
    "slug": "test-taxi",
    "email": "admin@testtaxi.com",
    "plan_tier": "starter",
    "billing_email": "billing@testtaxi.com"
  }'
```

### Test independent driver registration:

```bash
curl -X POST http://localhost:3001/api/drivers/register/independent \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "YOUR_USER_ID",
    "vehicle_make": "Toyota",
    "vehicle_model": "Camry",
    "vehicle_year": 2020,
    "vehicle_color": "Black",
    "license_plate": "ABC123",
    "license_number": "D1234567",
    "license_state": "CA",
    "insurance_provider": "State Farm",
    "insurance_policy_number": "POL123456"
  }'
```

---

## ✅ **STEP 6: DEPLOY LANDING PAGE** (5 minutes)

### Option A: Simple HTTP Server

```bash
cd frontend/pages
python3 -m http.server 8000
```

Then open: http://localhost:8000/b2b-landing.html

### Option B: Copy to your web server

```bash
# Copy to Apache
sudo cp frontend/pages/b2b-landing.html /var/www/html/

# Copy to Nginx
sudo cp frontend/pages/b2b-landing.html /usr/share/nginx/html/
```

### Option C: Deploy to Netlify/Vercel

1. Create account at netlify.com or vercel.com
2. Drag and drop `frontend/pages/b2b-landing.html`
3. Get your live URL!

---

## ✅ **STEP 7: SET UP STRIPE** (Optional - 15 minutes)

Follow the detailed guide: `STRIPE_SETUP_GUIDE.md`

Quick version:
1. Go to [stripe.com](https://stripe.com) and sign up
2. Create 4 products ($99, $299, $799, custom)
3. Copy Price IDs to `.env` file
4. Get API keys and add to `.env`
5. Restart server

---

## 🎉 **YOU'RE DONE!**

### What you have now:

✅ Database with B2B + Consumer support  
✅ API with 23 endpoints  
✅ Commission calculations (0% B2B, 9% 1099)  
✅ Landing page deployed  
✅ Ready to sign customers  

---

## 🚀 **NEXT STEPS**

### Today:
1. ✅ Test all API endpoints
2. ✅ Customize landing page with your branding
3. ✅ Create Stripe account

### This Week:
4. ✅ Set up Stripe products
5. ✅ Build simple admin dashboard
6. ✅ Create list of 50 local taxi/limo companies

### Next Week:
7. ✅ Call 10 companies per day
8. ✅ Book 3-5 demo calls
9. ✅ Sign first customer
10. ✅ Get first subscription payment

---

## 📚 **DOCUMENTATION**

- **Complete Setup:** `COMPLETE_SETUP_CHECKLIST.md`
- **Business Model:** `HYBRID_BUSINESS_MODEL.md`
- **Stripe Setup:** `STRIPE_SETUP_GUIDE.md`
- **All Steps:** `ALL_STEPS_COMPLETED.md`

---

## 🆘 **TROUBLESHOOTING**

### Database connection error:
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start it if needed
sudo systemctl start postgresql
```

### Port already in use:
```bash
# Change PORT in .env file
PORT=3002
```

### API endpoints not working:
```bash
# Check server logs
tail -f backend/logs/combined.log

# Verify routes are registered
grep "app.use" backend/src/server.ts
```

---

## 💡 **TIPS**

### Start Simple:
- Don't worry about Stripe initially
- Test with mock data first
- Get one company signed up manually
- Add features as you get feedback

### Focus on Sales:
- The tech is ready
- Now you need customers
- Call 10 companies today
- Book demos this week

### Iterate Fast:
- Launch with MVP
- Get feedback
- Improve weekly
- Scale gradually

---

## 🎯 **SUCCESS METRICS**

### Week 1:
- [ ] Database running
- [ ] API tested
- [ ] Landing page live
- [ ] Called 10 companies

### Week 2:
- [ ] Stripe configured
- [ ] 3 demo calls booked
- [ ] 1 company signed up
- [ ] First subscription payment

### Month 1:
- [ ] 5-10 companies
- [ ] $500-$3,000 MRR
- [ ] Feedback collected
- [ ] Roadmap created

---

## 🎉 **YOU'RE READY TO LAUNCH!**

Everything is set up. Now go sign your first customer! 🚀

**Questions?** Check the documentation files or ask for help.

