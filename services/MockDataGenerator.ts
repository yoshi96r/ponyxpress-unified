/**
 * Mock Data Generator
 * Generates realistic mock data for all app entities
 */

export interface MockUser {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  role: 'driver' | 'admin' | 'dispatcher' | 'manager';
  route?: string;
  vehicleId?: string;
  avatar?: string;
  isActive: boolean;
  lastLogin: string;
  stats?: {
    totalDeliveries: number;
    successRate: number;
    rating: number;
    totalEarnings: number;
  };
}

export interface MockPackage {
  id: string;
  trackingNumber: string;
  recipientName: string;
  recipientPhone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  status: 'pending' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed' | 'returned';
  priority: 'standard' | 'priority' | 'express' | 'overnight';
  weight: number;
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  value: number;
  deliveryDate: string;
  deliveryTime?: string;
  signature?: string;
  notes?: string;
  specialInstructions?: string;
  attempts: number;
  lastAttemptDate?: string;
  estimatedDeliveryTime?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface MockRoute {
  id: string;
  name: string;
  driverId: string;
  vehicleId: string;
  date: string;
  status: 'planned' | 'active' | 'completed' | 'cancelled';
  packages: MockPackage[];
  stops: MockStop[];
  totalDistance: number;
  estimatedDuration: number;
  actualDuration?: number;
  startTime?: string;
  endTime?: string;
}

export interface MockStop {
  id: string;
  sequence: number;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  packages: string[]; // Package IDs
  completed: boolean;
  arrivalTime?: string;
  departureTime?: string;
  notes?: string;
}

export interface MockVehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  vin: string;
  type: 'van' | 'truck' | 'car' | 'motorcycle';
  capacity: number;
  fuelType: 'gasoline' | 'diesel' | 'electric' | 'hybrid';
  status: 'active' | 'maintenance' | 'retired';
  currentLocation?: {
    lat: number;
    lng: number;
  };
  mileage: number;
  lastMaintenance: string;
  nextMaintenance: string;
}

class MockDataGenerator {
  private static instance: MockDataGenerator;
  private firstNames = [
    'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
    'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
    'Thomas', 'Sarah', 'Christopher', 'Karen', 'Charles', 'Nancy', 'Daniel', 'Lisa',
    'Matthew', 'Betty', 'Anthony', 'Helen', 'Mark', 'Sandra', 'Donald', 'Donna',
  ];

  private lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
    'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
    'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White',
    'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
  ];

  private streets = [
    'Main St', 'Oak Ave', 'Pine St', 'Maple Dr', 'Cedar Ln', 'Elm St', 'Park Ave',
    'First St', 'Second St', 'Third St', 'Washington St', 'Lincoln Ave', 'Jefferson Dr',
    'Madison St', 'Adams Ave', 'Jackson St', 'Monroe Dr', 'Roosevelt Ave', 'Wilson St',
    'Kennedy Dr', 'Johnson Ave', 'Smith St', 'Brown Dr', 'Davis Ave', 'Miller St',
  ];

  private cities = [
    { name: 'New York', state: 'NY', lat: 40.7128, lng: -74.0060 },
    { name: 'Los Angeles', state: 'CA', lat: 34.0522, lng: -118.2437 },
    { name: 'Chicago', state: 'IL', lat: 41.8781, lng: -87.6298 },
    { name: 'Houston', state: 'TX', lat: 29.7604, lng: -95.3698 },
    { name: 'Phoenix', state: 'AZ', lat: 33.4484, lng: -112.0740 },
    { name: 'Philadelphia', state: 'PA', lat: 39.9526, lng: -75.1652 },
    { name: 'San Antonio', state: 'TX', lat: 29.4241, lng: -98.4936 },
    { name: 'San Diego', state: 'CA', lat: 32.7157, lng: -117.1611 },
    { name: 'Dallas', state: 'TX', lat: 32.7767, lng: -96.7970 },
    { name: 'San Jose', state: 'CA', lat: 37.3382, lng: -121.8863 },
  ];

  private vehicleMakes = [
    { make: 'Ford', models: ['Transit', 'E-Series', 'F-150', 'Ranger'] },
    { make: 'Chevrolet', models: ['Express', 'Silverado', 'Colorado'] },
    { make: 'Mercedes', models: ['Sprinter', 'Metris'] },
    { make: 'Ram', models: ['ProMaster', '1500', '2500'] },
    { make: 'Nissan', models: ['NV200', 'Titan', 'Frontier'] },
    { make: 'Isuzu', models: ['NPR', 'NQR', 'NRR'] },
  ];

  public static getInstance(): MockDataGenerator {
    if (!MockDataGenerator.instance) {
      MockDataGenerator.instance = new MockDataGenerator();
    }
    return MockDataGenerator.instance;
  }

  /**
   * Generate mock users
   */
  generateUsers(count: number = 50): MockUser[] {
    const users: MockUser[] = [];
    
    for (let i = 0; i < count; i++) {
      const firstName = this.getRandomItem(this.firstNames);
      const lastName = this.getRandomItem(this.lastNames);
      const role = this.getRandomItem(['driver', 'admin', 'dispatcher', 'manager'] as const);
      
      users.push({
        id: `user_${i + 1}`,
        employeeId: `EMP${String(i + 1).padStart(4, '0')}`,
        name: `${firstName} ${lastName}`,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@ponyxpress.com`,
        phone: this.generatePhoneNumber(),
        role,
        route: role === 'driver' ? `Route ${Math.floor(Math.random() * 20) + 1}` : undefined,
        vehicleId: role === 'driver' ? `vehicle_${Math.floor(Math.random() * 30) + 1}` : undefined,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}${lastName}`,
        isActive: Math.random() > 0.1, // 90% active
        lastLogin: this.generateRecentDate(),
        stats: role === 'driver' ? {
          totalDeliveries: Math.floor(Math.random() * 1000) + 100,
          successRate: Math.random() * 0.15 + 0.85, // 85-100%
          rating: Math.random() * 1 + 4, // 4-5 stars
          totalEarnings: Math.floor(Math.random() * 50000) + 10000,
        } : undefined,
      });
    }
    
    return users;
  }

  /**
   * Generate mock packages
   */
  generatePackages(count: number = 200): MockPackage[] {
    const packages: MockPackage[] = [];
    const statuses: MockPackage['status'][] = [
      'pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned'
    ];
    const priorities: MockPackage['priority'][] = ['standard', 'priority', 'express', 'overnight'];
    
    for (let i = 0; i < count; i++) {
      const city = this.getRandomItem(this.cities);
      const streetNumber = Math.floor(Math.random() * 9999) + 1;
      const street = this.getRandomItem(this.streets);
      
      packages.push({
        id: `pkg_${i + 1}`,
        trackingNumber: this.generateTrackingNumber(),
        recipientName: `${this.getRandomItem(this.firstNames)} ${this.getRandomItem(this.lastNames)}`,
        recipientPhone: this.generatePhoneNumber(),
        address: `${streetNumber} ${street}`,
        city: city.name,
        state: city.state,
        zipCode: this.generateZipCode(),
        status: this.getRandomItem(statuses),
        priority: this.getRandomItem(priorities),
        weight: Math.round((Math.random() * 50 + 0.5) * 10) / 10, // 0.5-50.5 lbs
        dimensions: {
          length: Math.floor(Math.random() * 24) + 6, // 6-30 inches
          width: Math.floor(Math.random() * 18) + 4,  // 4-22 inches
          height: Math.floor(Math.random() * 12) + 2, // 2-14 inches
        },
        value: Math.floor(Math.random() * 500) + 10, // $10-$510
        deliveryDate: this.generateFutureDate(),
        deliveryTime: Math.random() > 0.5 ? this.generateTimeSlot() : undefined,
        signature: Math.random() > 0.7 ? 'Required' : undefined,
        notes: Math.random() > 0.8 ? this.generateDeliveryNote() : undefined,
        specialInstructions: Math.random() > 0.9 ? this.generateSpecialInstructions() : undefined,
        attempts: Math.floor(Math.random() * 3),
        lastAttemptDate: Math.random() > 0.6 ? this.generateRecentDate() : undefined,
        estimatedDeliveryTime: this.generateTimeSlot(),
        coordinates: {
          lat: city.lat + (Math.random() - 0.5) * 0.1, // Small random offset
          lng: city.lng + (Math.random() - 0.5) * 0.1,
        },
      });
    }
    
    return packages;
  }

  /**
   * Generate mock routes
   */
  generateRoutes(count: number = 25, packages: MockPackage[], users: MockUser[]): MockRoute[] {
    const routes: MockRoute[] = [];
    const drivers = users.filter(u => u.role === 'driver');
    const statuses: MockRoute['status'][] = ['planned', 'active', 'completed', 'cancelled'];
    
    for (let i = 0; i < count; i++) {
      const driver = this.getRandomItem(drivers);
      const routePackages = this.getRandomItems(packages, Math.floor(Math.random() * 15) + 5); // 5-20 packages
      const stops = this.generateStopsFromPackages(routePackages);
      
      routes.push({
        id: `route_${i + 1}`,
        name: `Route ${String(i + 1).padStart(3, '0')}`,
        driverId: driver.id,
        vehicleId: driver.vehicleId || `vehicle_${i + 1}`,
        date: this.generateDateRange(),
        status: this.getRandomItem(statuses),
        packages: routePackages,
        stops,
        totalDistance: Math.floor(Math.random() * 100) + 20, // 20-120 miles
        estimatedDuration: Math.floor(Math.random() * 360) + 120, // 2-8 hours in minutes
        actualDuration: Math.random() > 0.5 ? Math.floor(Math.random() * 400) + 100 : undefined,
        startTime: Math.random() > 0.3 ? this.generateTimeSlot() : undefined,
        endTime: Math.random() > 0.6 ? this.generateTimeSlot() : undefined,
      });
    }
    
    return routes;
  }

  /**
   * Generate mock vehicles
   */
  generateVehicles(count: number = 30): MockVehicle[] {
    const vehicles: MockVehicle[] = [];
    const types: MockVehicle['type'][] = ['van', 'truck', 'car', 'motorcycle'];
    const fuelTypes: MockVehicle['fuelType'][] = ['gasoline', 'diesel', 'electric', 'hybrid'];
    const statuses: MockVehicle['status'][] = ['active', 'maintenance', 'retired'];
    
    for (let i = 0; i < count; i++) {
      const vehicleBrand = this.getRandomItem(this.vehicleMakes);
      const model = this.getRandomItem(vehicleBrand.models);
      const year = Math.floor(Math.random() * 10) + 2015; // 2015-2024
      
      vehicles.push({
        id: `vehicle_${i + 1}`,
        make: vehicleBrand.make,
        model,
        year,
        licensePlate: this.generateLicensePlate(),
        vin: this.generateVIN(),
        type: this.getRandomItem(types),
        capacity: Math.floor(Math.random() * 2000) + 500, // 500-2500 lbs
        fuelType: this.getRandomItem(fuelTypes),
        status: this.getRandomItem(statuses),
        currentLocation: Math.random() > 0.3 ? {
          lat: 40.7128 + (Math.random() - 0.5) * 0.5,
          lng: -74.0060 + (Math.random() - 0.5) * 0.5,
        } : undefined,
        mileage: Math.floor(Math.random() * 200000) + 10000,
        lastMaintenance: this.generateRecentDate(),
        nextMaintenance: this.generateFutureDate(),
      });
    }
    
    return vehicles;
  }

  // Helper methods
  private getRandomItem<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  private getRandomItems<T>(array: T[], count: number): T[] {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, array.length));
  }

  private generatePhoneNumber(): string {
    const area = Math.floor(Math.random() * 800) + 200;
    const exchange = Math.floor(Math.random() * 800) + 200;
    const number = Math.floor(Math.random() * 10000);
    return `+1 (${area}) ${exchange}-${String(number).padStart(4, '0')}`;
  }

  private generateTrackingNumber(): string {
    const prefix = 'PX';
    const number = Math.floor(Math.random() * 1000000000);
    return `${prefix}${String(number).padStart(9, '0')}`;
  }

  private generateZipCode(): string {
    return String(Math.floor(Math.random() * 90000) + 10000);
  }

  private generateRecentDate(): string {
    const now = new Date();
    const daysAgo = Math.floor(Math.random() * 30);
    const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    return date.toISOString();
  }

  private generateFutureDate(): string {
    const now = new Date();
    const daysFromNow = Math.floor(Math.random() * 7) + 1;
    const date = new Date(now.getTime() + daysFromNow * 24 * 60 * 60 * 1000);
    return date.toISOString().split('T')[0];
  }

  private generateDateRange(): string {
    return this.generateFutureDate();
  }

  private generateTimeSlot(): string {
    const hour = Math.floor(Math.random() * 12) + 8; // 8 AM - 8 PM
    const minute = Math.floor(Math.random() * 4) * 15; // 0, 15, 30, 45
    const period = hour < 12 ? 'AM' : 'PM';
    const displayHour = hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`;
  }

  private generateDeliveryNote(): string {
    const notes = [
      'Leave at front door',
      'Ring doorbell',
      'Call upon arrival',
      'Fragile - handle with care',
      'Signature required',
      'Leave with neighbor if not home',
      'Business hours only',
      'Side entrance preferred',
    ];
    return this.getRandomItem(notes);
  }

  private generateSpecialInstructions(): string {
    const instructions = [
      'Apartment building - use buzzer',
      'Gated community - call for access',
      'Large dog on property',
      'Construction zone - use caution',
      'Elderly recipient - be patient',
      'Business delivery - loading dock',
      'Rural address - GPS may be inaccurate',
      'High-value package - extra security',
    ];
    return this.getRandomItem(instructions);
  }

  private generateLicensePlate(): string {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    let plate = '';
    
    // Format: ABC-1234
    for (let i = 0; i < 3; i++) {
      plate += letters[Math.floor(Math.random() * letters.length)];
    }
    plate += '-';
    for (let i = 0; i < 4; i++) {
      plate += numbers[Math.floor(Math.random() * numbers.length)];
    }
    
    return plate;
  }

  private generateVIN(): string {
    const chars = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
    let vin = '';
    for (let i = 0; i < 17; i++) {
      vin += chars[Math.floor(Math.random() * chars.length)];
    }
    return vin;
  }

  private generateStopsFromPackages(packages: MockPackage[]): MockStop[] {
    const addressGroups = new Map<string, MockPackage[]>();
    
    // Group packages by address
    packages.forEach(pkg => {
      const key = `${pkg.address}, ${pkg.city}, ${pkg.state}`;
      if (!addressGroups.has(key)) {
        addressGroups.set(key, []);
      }
      addressGroups.get(key)!.push(pkg);
    });
    
    // Create stops from grouped addresses
    const stops: MockStop[] = [];
    let sequence = 1;
    
    addressGroups.forEach((pkgs, address) => {
      const firstPkg = pkgs[0];
      stops.push({
        id: `stop_${sequence}`,
        sequence,
        address,
        coordinates: firstPkg.coordinates,
        packages: pkgs.map(p => p.id),
        completed: Math.random() > 0.7, // 30% completed
        arrivalTime: Math.random() > 0.5 ? this.generateTimeSlot() : undefined,
        departureTime: Math.random() > 0.7 ? this.generateTimeSlot() : undefined,
        notes: Math.random() > 0.8 ? this.generateDeliveryNote() : undefined,
      });
      sequence++;
    });
    
    return stops.sort((a, b) => a.sequence - b.sequence);
  }
}

export default MockDataGenerator;
