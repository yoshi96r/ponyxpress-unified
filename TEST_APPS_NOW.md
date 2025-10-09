# 🧪 Test Your Apps Now - Step-by-Step Guide

**Goal:** Test rider and driver apps to find and fix bugs before deployment

---

## 🎯 TESTING PRIORITY

1. **Rider App** (rideshare/) - Test first, this is what customers use
2. **Backend API** - Make sure it's working
3. **Driver App** - Test second, this is what drivers use

---

## 📱 TEST 1: RIDER APP (30 minutes)

### **Start the Rider App:**

```bash
cd /home/joshua/Downloads/PonyXpress-main/rideshare
bun install
bunx rork start -p k15q72s5a1utla63te7cn --tunnel
```

**You'll see a QR code. Scan it with:**
- **iPhone:** Camera app → Opens in Expo Go
- **Android:** Expo Go app → Scan QR code

### **Test Checklist:**

#### 1. **Home Screen** (2 min)
- [ ] App loads without crashing
- [ ] You see the home/booking screen
- [ ] Map displays your current location
- [ ] "Where to?" input field is visible

#### 2. **Ride Booking** (5 min)
- [ ] Tap "Where to?" field
- [ ] Type a destination address
- [ ] See autocomplete suggestions
- [ ] Select a destination
- [ ] See ride options (Economy, Premium, XL)
- [ ] See price estimates
- [ ] Tap "Request Ride" button

**Expected:** Should show "Finding driver..." or similar

#### 3. **Ride History** (2 min)
- [ ] Navigate to History tab
- [ ] See list of past rides (or empty state)
- [ ] Tap on a ride
- [ ] See ride details (pickup, destination, price, driver)

#### 4. **Profile** (3 min)
- [ ] Navigate to Profile tab
- [ ] See user information
- [ ] Tap "Edit Profile"
- [ ] Change name or phone
- [ ] Save changes
- [ ] Verify changes saved

#### 5. **Payment Methods** (3 min)
- [ ] Go to Payment Methods
- [ ] See "Add Payment Method" button
- [ ] Tap it
- [ ] See credit card form (Stripe test mode)
- [ ] Try adding test card: 4242 4242 4242 4242

#### 6. **Scheduled Rides** (3 min)
- [ ] Find "Schedule Ride" option
- [ ] Select pickup location
- [ ] Select destination
- [ ] Choose date/time in future
- [ ] Confirm scheduled ride
- [ ] See it in scheduled rides list

#### 7. **Settings** (2 min)
- [ ] Open Settings
- [ ] Toggle notifications on/off
- [ ] Change language (if available)
- [ ] View privacy policy
- [ ] View terms of service

#### 8. **Error Handling** (5 min)
- [ ] Turn off WiFi/data
- [ ] Try to request a ride
- [ ] Should see "No internet connection" error
- [ ] Turn WiFi/data back on
- [ ] App should reconnect

#### 9. **Performance** (5 min)
- [ ] Navigate between screens quickly
- [ ] No lag or freezing
- [ ] Map scrolls smoothly
- [ ] Animations are smooth
- [ ] No crashes

### **Common Issues & Fixes:**

**Issue:** App won't load
```bash
# Clear cache and restart
cd rideshare
rm -rf node_modules
bun install
bunx rork start -p k15q72s5a1utla63te7cn --tunnel
```

**Issue:** Map not showing
- Check location permissions in phone settings
- Make sure GPS is enabled

**Issue:** Can't request ride
- Check if backend is running (see Test 2 below)
- Check API_BASE_URL in config/api.ts

---

## 🔧 TEST 2: BACKEND API (15 minutes)

### **Start the Backend:**

```bash
cd /home/joshua/Downloads/PonyXpress-main/backend
npm install
npm start
```

**Should see:** "Server running on port 3001"

### **Test API Endpoints:**

#### 1. **Test Pricing Plans** (2 min)

```bash
curl http://localhost:3001/api/pricing-plans
```

**Expected:** JSON with 3 pricing plans (Starter, Professional, Enterprise)

#### 2. **Test Ride Request** (3 min)

First, you need an auth token. For testing, create a test user:

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "phone": "555-1234"
  }'
```

**Expected:** Returns user object with auth token

Save the token, then test ride request:

```bash
curl -X POST http://localhost:3001/api/rides/request \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "pickup": {
      "address": "123 Main St, Stewart, MN",
      "lat": 44.7235,
      "lng": -94.4897
    },
    "destination": {
      "address": "456 Oak Ave, Hutchinson, MN",
      "lat": 44.8886,
      "lng": -94.3708
    },
    "rideType": "economy"
  }'
```

**Expected:** Returns ride object with estimated price

#### 3. **Test Database Connection** (2 min)

```bash
cd backend
npm run test:db
```

**Or manually check:**

```bash
psql postgresql://pony_xpress_user:secure_password_2024@localhost:5432/pony_xpress_db

# In psql:
\dt  # List tables
SELECT COUNT(*) FROM pricing_plans;  # Should return 3
\q   # Quit
```

#### 4. **Test Stripe Integration** (3 min)

Check if Stripe is configured:

```bash
cd backend
cat .env | grep STRIPE
```

**Should see:**
```
STRIPE_SECRET_KEY=sk_test_...
```

If it says "placeholder", you need to set up Stripe (see STRIPE_SETUP_GUIDE.md)

#### 5. **Check Server Logs** (5 min)

```bash
cd backend
tail -f logs/app.log
```

**Look for:**
- ✅ "Server running on port 3001"
- ✅ "Database connected"
- ✅ "WebSocket server started"
- ❌ Any ERROR messages

### **Common Backend Issues & Fixes:**

**Issue:** Port 3001 already in use
```bash
# Kill existing process
lsof -ti:3001 | xargs kill -9

# Restart
npm start
```

**Issue:** Database connection error
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start if not running
sudo systemctl start postgresql

# Test connection
psql postgresql://pony_xpress_user:secure_password_2024@localhost:5432/pony_xpress_db
```

**Issue:** Missing environment variables
```bash
# Check .env file exists
cd backend
cat .env

# If missing, copy from example
cp .env.example .env
# Edit with your values
nano .env
```

---

## 🚗 TEST 3: DRIVER APP (30 minutes)

### **Start the Driver App:**

```bash
cd /home/joshua/Downloads/PonyXpress-main
bun install
bun start
```

**Scan QR code with Expo Go**

### **Test Checklist:**

#### 1. **Driver Login** (3 min)
- [ ] See login screen
- [ ] Enter test driver credentials
- [ ] Successfully log in
- [ ] See driver dashboard

#### 2. **Go Online/Offline** (2 min)
- [ ] See "Go Online" button
- [ ] Tap to go online
- [ ] Status changes to "Online"
- [ ] Tap to go offline
- [ ] Status changes to "Offline"

#### 3. **Accept Ride Request** (5 min)
- [ ] Go online
- [ ] Wait for ride request (or simulate one)
- [ ] See ride request notification
- [ ] See pickup location, destination, estimated earnings
- [ ] Tap "Accept"
- [ ] See navigation to pickup

#### 4. **Navigate to Pickup** (5 min)
- [ ] See map with route to pickup
- [ ] See ETA to pickup
- [ ] See "Arrived" button when close
- [ ] Tap "Arrived"
- [ ] See "Start Ride" button

#### 5. **Complete Ride** (5 min)
- [ ] Tap "Start Ride"
- [ ] See navigation to destination
- [ ] See "Complete Ride" button
- [ ] Tap "Complete Ride"
- [ ] See earnings summary
- [ ] See rating prompt

#### 6. **Earnings** (3 min)
- [ ] Navigate to Earnings tab
- [ ] See today's earnings
- [ ] See weekly earnings
- [ ] See ride history with earnings
- [ ] See cash out option

#### 7. **Driver Profile** (3 min)
- [ ] Navigate to Profile
- [ ] See driver info (name, rating, vehicle)
- [ ] See documents (license, insurance)
- [ ] See vehicle details
- [ ] Edit vehicle info

#### 8. **Performance** (4 min)
- [ ] Navigate between screens
- [ ] Check for lag or crashes
- [ ] Test GPS accuracy
- [ ] Test offline mode

---

## 📊 TESTING RESULTS TEMPLATE

Create a file called `TESTING_RESULTS.md` and fill this out:

```markdown
# Testing Results - [Date]

## Rider App
- [ ] PASS - App loads
- [ ] PASS - Ride booking works
- [ ] PASS - Payment methods work
- [ ] FAIL - [Describe issue]

**Bugs Found:**
1. [Bug description]
2. [Bug description]

## Backend API
- [ ] PASS - Server starts
- [ ] PASS - Database connected
- [ ] PASS - API endpoints work
- [ ] FAIL - [Describe issue]

**Bugs Found:**
1. [Bug description]

## Driver App
- [ ] PASS - App loads
- [ ] PASS - Accept rides works
- [ ] PASS - Navigation works
- [ ] FAIL - [Describe issue]

**Bugs Found:**
1. [Bug description]

## Critical Issues (Must Fix Before Launch):
1. [Critical bug]
2. [Critical bug]

## Minor Issues (Can Fix After Launch):
1. [Minor bug]
2. [Minor bug]

## Overall Status:
- [ ] Ready for App Store submission
- [ ] Needs more work (list what needs to be done)
```

---

## 🐛 BUG FIXING WORKFLOW

When you find a bug:

1. **Document it:**
   - What were you doing?
   - What happened?
   - What should have happened?
   - Can you reproduce it?

2. **Check logs:**
   ```bash
   # Rider app logs
   cd rideshare
   bunx rork start -p k15q72s5a1utla63te7cn --tunnel
   # Look for errors in terminal
   
   # Backend logs
   cd backend
   tail -f logs/app.log
   ```

3. **Fix it:**
   - Find the relevant file
   - Make the fix
   - Test again
   - Commit the fix

4. **Test the fix:**
   - Restart the app
   - Try to reproduce the bug
   - Verify it's fixed

---

## ✅ TESTING COMPLETE CHECKLIST

Before moving to deployment:

- [ ] Rider app tested - no critical bugs
- [ ] Driver app tested - no critical bugs
- [ ] Backend API tested - all endpoints work
- [ ] Database tested - all queries work
- [ ] Payment processing tested (Stripe test mode)
- [ ] Real-time tracking tested
- [ ] Push notifications tested
- [ ] Offline mode tested
- [ ] Error handling tested
- [ ] Performance tested (no lag/crashes)

**Once all checked, you're ready for Week 2 of COMPLETE_DEPLOYMENT_ROADMAP.md!**

---

## 🚀 START TESTING NOW

**Run these 3 commands in 3 separate terminals:**

**Terminal 1 - Backend:**
```bash
cd /home/joshua/Downloads/PonyXpress-main/backend
npm start
```

**Terminal 2 - Rider App:**
```bash
cd /home/joshua/Downloads/PonyXpress-main/rideshare
bunx rork start -p k15q72s5a1utla63te7cn --tunnel
```

**Terminal 3 - Driver App:**
```bash
cd /home/joshua/Downloads/PonyXpress-main
bun start
```

**Then test everything above! 🧪**

**Estimated time: 1-2 hours for complete testing**

