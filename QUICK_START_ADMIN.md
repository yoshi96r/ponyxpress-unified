# 🚀 Quick Start - Admin Features

## Your Admin Account

```
Email: joshua.rotgers@gmail.com
Employee ID: joshua.rotgers
Password: Di@nna2020
Role: SUPER_ADMIN
```

---

## 🎯 Quick Commands

### 1. Reset Database (Clean Slate)
```bash
cd backend
npm run seed
```

This will:
- ✅ Create your admin account
- ❌ Remove all mock data
- 🧹 Give you a clean database

---

### 2. Start Backend Server
```bash
cd backend
npm run dev
```

Server will run on: `http://localhost:3001`

---

### 3. Test Admin API (Optional)
```bash
./test-admin-api.sh
```

This will test all CRUD operations.

---

## 📱 Using the Mobile App

### Login Screen

1. Open the app
2. Enter:
   - **Employee ID:** `joshua.rotgers`
   - **Password:** `Di@nna2020`
3. Tap "Login"

You should now have full admin access!

---

## 🔧 Admin Operations via API

### Create a Driver

```bash
curl -X POST http://localhost:3001/api/users \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "driver001",
    "email": "driver@example.com",
    "name": "John Driver",
    "password": "SecurePass123!",
    "role": "DRIVER"
  }'
```

### Create a Package

```bash
curl -X POST http://localhost:3001/api/packages \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "trackingNumber": "PX2024001001",
    "recipientName": "Customer Name",
    "recipientPhone": "+1-555-1234",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "weight": 5.0,
    "dimensions": { "length": 12, "width": 8, "height": 6 },
    "priority": "STANDARD"
  }'
```

### Create a Vehicle

```bash
curl -X POST http://localhost:3001/api/vehicles \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vehicleNumber": "PX-001",
    "make": "Ford",
    "model": "Transit",
    "year": 2023,
    "licensePlate": "ABC-1234",
    "status": "AVAILABLE"
  }'
```

### Delete Operations

```bash
# Delete user
curl -X DELETE http://localhost:3001/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN"

# Delete package
curl -X DELETE http://localhost:3001/api/packages/PACKAGE_ID \
  -H "Authorization: Bearer YOUR_TOKEN"

# Delete vehicle
curl -X DELETE http://localhost:3001/api/vehicles/VEHICLE_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📋 Available Roles

When creating users, choose from:

- `SUPER_ADMIN` - Full access (like you!)
- `LOGISTICS_MANAGER` - Manage everything except users
- `OPERATIONS_MANAGER` - Manage operations
- `DISPATCHER` - Assign routes and packages
- `DRIVER` - View and complete deliveries
- `FLEET_MANAGER` - Manage vehicles
- `WAREHOUSE_MANAGER` - Manage inventory
- `CUSTOMER_SERVICE` - Handle customers

---

## 🔍 Checking What's in the Database

### List Users
```bash
curl http://localhost:3001/api/users \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### List Packages
```bash
curl http://localhost:3001/api/packages \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### List Vehicles
```bash
curl http://localhost:3001/api/vehicles \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🎨 Building Admin UI

You can now build admin screens in the mobile app using these APIs:

### Example: User Management Screen

```typescript
import { apiService } from '../services/ApiService';

// Get all users
const users = await apiService.getUsers({ page: 1, limit: 20 });

// Create user
await apiService.createUser({
  employeeId: 'driver001',
  email: 'driver@example.com',
  name: 'John Driver',
  password: 'SecurePass123!',
  role: 'DRIVER'
});

// Update user
await apiService.updateUser(userId, {
  name: 'Updated Name',
  isActive: false
});

// Delete user
await apiService.deleteUser(userId);
```

### Example: Package Management Screen

```typescript
// Get all packages
const packages = await apiService.getPackages({ page: 1, limit: 20 });

// Create package
await apiService.createPackage({
  trackingNumber: 'PX2024001001',
  recipientName: 'Customer Name',
  // ... other fields
});

// Delete package
await apiService.deletePackage(packageId);
```

---

## 🚨 Important Notes

1. **No Mock Data:** The database is completely clean - only your admin account exists
2. **Production Ready:** All CRUD operations have proper error handling and validation
3. **Secure:** All passwords are hashed, all routes require authentication
4. **Logged:** All operations are logged for audit purposes

---

## 📚 Full Documentation

See `ADMIN_CRUD_IMPLEMENTATION.md` for complete API documentation.

---

## ✅ What's Working

- ✅ Admin login with your real credentials
- ✅ User CRUD (Create, Read, Update, Delete)
- ✅ Package CRUD
- ✅ Vehicle CRUD
- ✅ Route management
- ✅ Delivery management
- ✅ Role-based permissions
- ✅ Clean database (no mock data)

---

## 🎉 You're Ready!

Your Pony-Xpress admin system is fully functional and ready for production use!

**Next Steps:**
1. Login to the app with your credentials
2. Create your first real driver
3. Add your first real vehicle
4. Create your first real package
5. Start managing your logistics business!

**Need help?** Check the full documentation in `ADMIN_CRUD_IMPLEMENTATION.md`

