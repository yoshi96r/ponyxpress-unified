# 🚀 Hybrid Model Implementation Guide

## 📋 **OVERVIEW**

This guide shows you how to implement the **hybrid business model** that combines:
1. **B2B SaaS** - Sell to companies ($99-$799/month)
2. **Consumer Marketplace** - 1099 drivers (9% commission)

---

## 🗄️ **DATABASE SETUP**

### **Step 1: Run Migration**

```bash
cd /home/joshua/Downloads/PonyXpress-main
psql -U postgres -d ponyxpress -f backend/migrations/007_create_b2b_saas_tables.sql
```

### **What This Creates:**

#### **New Tables:**
- `companies` - B2B customer companies
- `company_subscriptions` - Subscription history
- `company_users` - Company admin users
- `pricing_plans` - SaaS pricing tiers
- `company_metrics` - Analytics per company

#### **New Columns on Existing Tables:**

**drivers table:**
- `company_id` - Links driver to B2B company (NULL for 1099)
- `driver_type` - 'company' or 'independent'
- `employee_id` - Company's internal ID for driver
- `hire_date` - When driver was hired
- `driver_status` - 'active', 'inactive', 'suspended'

**rides table:**
- `company_id` - Which company this ride belongs to
- `commission_rate` - 0% for B2B, 9% for 1099
- `platform_fee` - Dollar amount of commission
- `driver_earnings` - What driver actually earns

#### **Views Created:**
- `company_dashboard_stats` - Stats for each company
- `revenue_breakdown` - B2B vs Consumer revenue
- `driver_earnings_comparison` - Earnings by driver type
- `independent_driver_metrics` - 1099 driver performance

---

## 🔧 **BACKEND IMPLEMENTATION**

### **Step 2: Create Driver Type Enum**

```typescript
// types/driver.ts

export enum DriverType {
  COMPANY = 'company',      // B2B employee driver
  INDEPENDENT = 'independent' // 1099 contractor
}

export interface Driver {
  id: string;
  user_id: string;
  company_id?: string;      // NULL for independent drivers
  driver_type: DriverType;
  employee_id?: string;     // For company drivers
  hire_date?: Date;         // For company drivers
  driver_status: 'active' | 'inactive' | 'suspended';
  // ... other fields
}
```

### **Step 3: Commission Calculation Service**

```typescript
// backend/services/commissionService.ts

export class CommissionService {
  
  /**
   * Calculate platform fee based on driver type
   */
  static calculatePlatformFee(
    rideAmount: number, 
    driverType: DriverType
  ): number {
    if (driverType === DriverType.INDEPENDENT) {
      // 1099 driver - charge 9% commission
      return rideAmount * 0.09;
    } else {
      // Company driver - no commission (company pays monthly fee)
      return 0;
    }
  }
  
  /**
   * Calculate driver earnings
   */
  static calculateDriverEarnings(
    rideAmount: number,
    driverType: DriverType
  ): number {
    const platformFee = this.calculatePlatformFee(rideAmount, driverType);
    return rideAmount - platformFee;
  }
  
  /**
   * Get commission rate as percentage
   */
  static getCommissionRate(driverType: DriverType): number {
    return driverType === DriverType.INDEPENDENT ? 9.0 : 0.0;
  }
}
```

### **Step 4: Update Ride Completion Logic**

```typescript
// backend/services/rideService.ts

import { CommissionService } from './commissionService';

export class RideService {
  
  async completeRide(rideId: string): Promise<Ride> {
    // Get ride and driver info
    const ride = await db.rides.findById(rideId);
    const driver = await db.drivers.findById(ride.driver_id);
    
    // Calculate commission
    const platformFee = CommissionService.calculatePlatformFee(
      ride.final_amount,
      driver.driver_type
    );
    
    const driverEarnings = CommissionService.calculateDriverEarnings(
      ride.final_amount,
      driver.driver_type
    );
    
    const commissionRate = CommissionService.getCommissionRate(
      driver.driver_type
    );
    
    // Update ride
    const updatedRide = await db.rides.update(rideId, {
      status: 'completed',
      commission_rate: commissionRate,
      platform_fee: platformFee,
      driver_earnings: driverEarnings,
      company_id: driver.company_id,
      completed_at: new Date()
    });
    
    // Process payment
    await this.processPayment(updatedRide, driver);
    
    return updatedRide;
  }
  
  private async processPayment(ride: Ride, driver: Driver) {
    if (driver.driver_type === DriverType.INDEPENDENT) {
      // 1099 driver - pay them directly (minus commission)
      await this.payDriver(driver.id, ride.driver_earnings);
      
      // Platform keeps the commission
      await this.recordPlatformRevenue(ride.platform_fee);
      
    } else {
      // Company driver - pay the company
      // Company already pays monthly subscription
      await this.recordCompanyRide(ride.company_id, ride.id);
    }
  }
}
```

### **Step 5: Driver Onboarding API**

```typescript
// backend/routes/drivers.ts

// Register as independent 1099 driver
router.post('/api/drivers/register/independent', async (req, res) => {
  const { user_id, vehicle_info, license_info } = req.body;
  
  // Create driver as independent
  const driver = await db.drivers.create({
    user_id,
    driver_type: DriverType.INDEPENDENT,
    driver_status: 'active',
    vehicle_info,
    license_info,
    company_id: null // No company
  });
  
  res.json({ driver });
});

// Register driver for a company (B2B)
router.post('/api/companies/:companyId/drivers', async (req, res) => {
  const { companyId } = req.params;
  const { user_id, employee_id, vehicle_info } = req.body;
  
  // Verify company exists and has capacity
  const company = await db.companies.findById(companyId);
  const driverCount = await db.drivers.countByCompany(companyId);
  
  if (driverCount >= company.max_drivers) {
    return res.status(400).json({ 
      error: `Company has reached max driver limit of ${company.max_drivers}` 
    });
  }
  
  // Create driver as company employee
  const driver = await db.drivers.create({
    user_id,
    driver_type: DriverType.COMPANY,
    driver_status: 'active',
    company_id: companyId,
    employee_id,
    hire_date: new Date(),
    vehicle_info
  });
  
  res.json({ driver });
});
```

---

## 📱 **FRONTEND IMPLEMENTATION**

### **Step 6: Driver Registration Flow**

```typescript
// rideshare/app/driver-signup.tsx

export default function DriverSignup() {
  const [driverType, setDriverType] = useState<'independent' | 'company'>(null);
  
  return (
    <View>
      <Text>How do you want to drive?</Text>
      
      {/* Option 1: Independent 1099 Driver */}
      <TouchableOpacity onPress={() => setDriverType('independent')}>
        <View style={styles.option}>
          <Text style={styles.title}>Drive Independently</Text>
          <Text>• Earn 91% of every ride</Text>
          <Text>• Set your own schedule</Text>
          <Text>• No monthly fees</Text>
          <Text>• 9% platform fee</Text>
        </View>
      </TouchableOpacity>
      
      {/* Option 2: Company Driver */}
      <TouchableOpacity onPress={() => setDriverType('company')}>
        <View style={styles.option}>
          <Text style={styles.title}>Drive for a Company</Text>
          <Text>• Work for taxi/limo company</Text>
          <Text>• Company sets your pay</Text>
          <Text>• No platform fees</Text>
          <Text>• Enter company code</Text>
        </View>
      </TouchableOpacity>
      
      {driverType === 'independent' && <IndependentDriverForm />}
      {driverType === 'company' && <CompanyDriverForm />}
    </View>
  );
}
```

### **Step 7: Earnings Display**

```typescript
// rideshare/components/DriverEarnings.tsx

export function DriverEarnings({ driver, rides }) {
  const totalFares = rides.reduce((sum, r) => sum + r.final_amount, 0);
  const totalFees = rides.reduce((sum, r) => sum + r.platform_fee, 0);
  const totalEarnings = rides.reduce((sum, r) => sum + r.driver_earnings, 0);
  
  return (
    <View>
      <Text style={styles.title}>Your Earnings</Text>
      
      <View style={styles.row}>
        <Text>Total Fares:</Text>
        <Text>${totalFares.toFixed(2)}</Text>
      </View>
      
      {driver.driver_type === 'independent' && (
        <View style={styles.row}>
          <Text>Platform Fee (9%):</Text>
          <Text>-${totalFees.toFixed(2)}</Text>
        </View>
      )}
      
      <View style={styles.row}>
        <Text style={styles.bold}>You Earn:</Text>
        <Text style={styles.bold}>${totalEarnings.toFixed(2)}</Text>
      </View>
      
      {driver.driver_type === 'independent' && (
        <Text style={styles.note}>
          You keep 91% of every ride (vs 70-75% on Uber/Lyft)
        </Text>
      )}
    </View>
  );
}
```

---

## 📊 **ANALYTICS & REPORTING**

### **Step 8: Revenue Dashboard**

```typescript
// backend/routes/analytics.ts

// Get revenue breakdown
router.get('/api/analytics/revenue', async (req, res) => {
  const breakdown = await db.query(`
    SELECT * FROM revenue_breakdown
    WHERE month >= NOW() - INTERVAL '12 months'
    ORDER BY month DESC
  `);
  
  res.json({ breakdown });
});

// Get projected monthly revenue
router.get('/api/analytics/projected-revenue', async (req, res) => {
  const projection = await db.query(`
    SELECT * FROM calculate_projected_monthly_revenue()
  `);
  
  res.json({ projection: projection[0] });
});

// Get driver earnings comparison
router.get('/api/analytics/driver-earnings', async (req, res) => {
  const comparison = await db.query(`
    SELECT * FROM driver_earnings_comparison
    ORDER BY total_rides DESC
  `);
  
  res.json({ comparison });
});
```

---

## 🎯 **TESTING THE HYBRID MODEL**

### **Step 9: Test Scenarios**

#### **Test 1: B2B Company Ride**
```sql
-- Create a company
INSERT INTO companies (name, slug, email, plan_tier, max_drivers, monthly_price)
VALUES ('ABC Taxi', 'abc-taxi', 'admin@abctaxi.com', 'professional', 25, 299.00);

-- Create a company driver
INSERT INTO drivers (user_id, driver_type, company_id, employee_id)
VALUES ('user-123', 'company', 'company-id', 'EMP001');

-- Create a ride
INSERT INTO rides (rider_id, driver_id, final_amount, status)
VALUES ('rider-456', 'driver-123', 25.00, 'completed');

-- Check: commission_rate should be 0.00, platform_fee should be 0.00
SELECT commission_rate, platform_fee, driver_earnings FROM rides WHERE id = 'ride-id';
-- Expected: 0.00, 0.00, 25.00
```

#### **Test 2: Independent 1099 Driver Ride**
```sql
-- Create an independent driver
INSERT INTO drivers (user_id, driver_type, company_id)
VALUES ('user-789', 'independent', NULL);

-- Create a ride
INSERT INTO rides (rider_id, driver_id, final_amount, status)
VALUES ('rider-456', 'driver-789', 25.00, 'completed');

-- Check: commission_rate should be 9.00, platform_fee should be 2.25
SELECT commission_rate, platform_fee, driver_earnings FROM rides WHERE id = 'ride-id';
-- Expected: 9.00, 2.25, 22.75
```

---

## 🚀 **LAUNCH CHECKLIST**

### **Phase 1: B2B Launch (Weeks 1-4)**
- [ ] Run database migration
- [ ] Build company management API
- [ ] Create admin dashboard for companies
- [ ] Set up Stripe subscriptions
- [ ] Build company landing page
- [ ] Sign first 5-10 companies
- [ ] Test with real rides

### **Phase 2: Add 1099 Support (Weeks 5-6)**
- [ ] Add driver_type selection to signup
- [ ] Build independent driver onboarding
- [ ] Test commission calculations
- [ ] Create driver recruitment page
- [ ] Recruit first 20-50 drivers

### **Phase 3: Scale Both (Weeks 7-12)**
- [ ] Monitor revenue from both streams
- [ ] Optimize driver matching
- [ ] Add analytics dashboards
- [ ] Expand to new cities
- [ ] Grow both networks

---

## 💡 **KEY DIFFERENCES**

### **B2B Company Drivers:**
- ✅ Linked to a company (`company_id` is set)
- ✅ `driver_type = 'company'`
- ✅ No commission on rides (0%)
- ✅ Company pays monthly subscription
- ✅ Company manages the driver

### **Independent 1099 Drivers:**
- ✅ Not linked to company (`company_id` is NULL)
- ✅ `driver_type = 'independent'`
- ✅ 9% commission on rides
- ✅ No monthly fees
- ✅ Self-managed

---

## 📈 **MONITORING SUCCESS**

### **Metrics to Track:**

**B2B Metrics:**
- Number of companies: `SELECT COUNT(*) FROM companies WHERE subscription_status = 'active'`
- MRR: `SELECT SUM(monthly_price) FROM companies WHERE subscription_status = 'active'`
- Company drivers: `SELECT COUNT(*) FROM drivers WHERE driver_type = 'company'`

**Consumer Metrics:**
- Independent drivers: `SELECT COUNT(*) FROM drivers WHERE driver_type = 'independent'`
- Commission revenue: `SELECT SUM(platform_fee) FROM rides WHERE created_at >= NOW() - INTERVAL '30 days'`
- Avg commission: `SELECT AVG(platform_fee) FROM rides WHERE driver_id IN (SELECT id FROM drivers WHERE driver_type = 'independent')`

**Combined:**
```sql
SELECT * FROM calculate_projected_monthly_revenue();
```

---

## 🎉 **YOU'RE READY!**

Your hybrid model is now set up to support:
- ✅ B2B SaaS revenue ($99-$799/month per company)
- ✅ Consumer marketplace revenue (9% per ride)
- ✅ Both driver types in one platform
- ✅ Automatic commission calculations
- ✅ Complete analytics

**Start with B2B, then add 1099 drivers. Best of both worlds! 🚀**

