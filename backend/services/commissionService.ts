/**
 * Commission Service
 * Handles commission calculations for hybrid B2B + Consumer model
 */

export enum DriverType {
  COMPANY = 'company',      // B2B employee driver
  INDEPENDENT = 'independent' // 1099 contractor
}

export interface CommissionCalculation {
  rideAmount: number;
  commissionRate: number;
  platformFee: number;
  driverEarnings: number;
  driverType: DriverType;
}

export class CommissionService {
  
  // Commission rates
  private static readonly INDEPENDENT_COMMISSION_RATE = 9.0; // 9%
  private static readonly COMPANY_COMMISSION_RATE = 0.0;     // 0% (they pay monthly)
  
  /**
   * Calculate platform fee based on driver type
   */
  static calculatePlatformFee(
    rideAmount: number, 
    driverType: DriverType
  ): number {
    if (driverType === DriverType.INDEPENDENT) {
      // 1099 driver - charge 9% commission
      return Number((rideAmount * (this.INDEPENDENT_COMMISSION_RATE / 100)).toFixed(2));
    } else {
      // Company driver - no commission (company pays monthly fee)
      return 0;
    }
  }
  
  /**
   * Calculate driver earnings after commission
   */
  static calculateDriverEarnings(
    rideAmount: number,
    driverType: DriverType
  ): number {
    const platformFee = this.calculatePlatformFee(rideAmount, driverType);
    return Number((rideAmount - platformFee).toFixed(2));
  }
  
  /**
   * Get commission rate as percentage
   */
  static getCommissionRate(driverType: DriverType): number {
    return driverType === DriverType.INDEPENDENT 
      ? this.INDEPENDENT_COMMISSION_RATE 
      : this.COMPANY_COMMISSION_RATE;
  }
  
  /**
   * Calculate complete commission breakdown
   */
  static calculateCommission(
    rideAmount: number,
    driverType: DriverType
  ): CommissionCalculation {
    const commissionRate = this.getCommissionRate(driverType);
    const platformFee = this.calculatePlatformFee(rideAmount, driverType);
    const driverEarnings = this.calculateDriverEarnings(rideAmount, driverType);
    
    return {
      rideAmount,
      commissionRate,
      platformFee,
      driverEarnings,
      driverType,
    };
  }
  
  /**
   * Calculate total platform revenue from multiple rides
   */
  static calculateTotalRevenue(rides: Array<{
    amount: number;
    driverType: DriverType;
  }>): {
    totalRides: number;
    totalAmount: number;
    totalPlatformFee: number;
    totalDriverEarnings: number;
    independentRides: number;
    independentRevenue: number;
    companyRides: number;
  } {
    let totalAmount = 0;
    let totalPlatformFee = 0;
    let totalDriverEarnings = 0;
    let independentRides = 0;
    let independentRevenue = 0;
    let companyRides = 0;
    
    rides.forEach(ride => {
      totalAmount += ride.amount;
      
      const platformFee = this.calculatePlatformFee(ride.amount, ride.driverType);
      const driverEarnings = this.calculateDriverEarnings(ride.amount, ride.driverType);
      
      totalPlatformFee += platformFee;
      totalDriverEarnings += driverEarnings;
      
      if (ride.driverType === DriverType.INDEPENDENT) {
        independentRides++;
        independentRevenue += platformFee;
      } else {
        companyRides++;
      }
    });
    
    return {
      totalRides: rides.length,
      totalAmount: Number(totalAmount.toFixed(2)),
      totalPlatformFee: Number(totalPlatformFee.toFixed(2)),
      totalDriverEarnings: Number(totalDriverEarnings.toFixed(2)),
      independentRides,
      independentRevenue: Number(independentRevenue.toFixed(2)),
      companyRides,
    };
  }
  
  /**
   * Compare earnings between platforms
   */
  static compareEarnings(rideAmount: number): {
    uber: { commission: number; driverEarns: number };
    yourPlatform: { commission: number; driverEarns: number };
    difference: number;
    percentageMore: number;
  } {
    // Uber/Lyft typically charges 25-30%, we'll use 27.5% average
    const uberCommissionRate = 27.5;
    const uberCommission = Number((rideAmount * (uberCommissionRate / 100)).toFixed(2));
    const uberDriverEarns = Number((rideAmount - uberCommission).toFixed(2));
    
    // Your platform (9% for independent drivers)
    const yourCommission = this.calculatePlatformFee(rideAmount, DriverType.INDEPENDENT);
    const yourDriverEarns = this.calculateDriverEarnings(rideAmount, DriverType.INDEPENDENT);
    
    const difference = Number((yourDriverEarns - uberDriverEarns).toFixed(2));
    const percentageMore = Number((((yourDriverEarns - uberDriverEarns) / uberDriverEarns) * 100).toFixed(2));
    
    return {
      uber: {
        commission: uberCommission,
        driverEarns: uberDriverEarns,
      },
      yourPlatform: {
        commission: yourCommission,
        driverEarns: yourDriverEarns,
      },
      difference,
      percentageMore,
    };
  }
  
  /**
   * Validate commission calculation
   */
  static validateCommission(
    rideAmount: number,
    platformFee: number,
    driverEarnings: number
  ): boolean {
    const total = Number((platformFee + driverEarnings).toFixed(2));
    const expected = Number(rideAmount.toFixed(2));
    
    // Allow for small rounding differences (1 cent)
    return Math.abs(total - expected) <= 0.01;
  }
  
  /**
   * Format commission for display
   */
  static formatCommission(commission: CommissionCalculation): string {
    if (commission.driverType === DriverType.INDEPENDENT) {
      return `Ride: $${commission.rideAmount.toFixed(2)} | ` +
             `Platform Fee (${commission.commissionRate}%): $${commission.platformFee.toFixed(2)} | ` +
             `Driver Earns: $${commission.driverEarnings.toFixed(2)}`;
    } else {
      return `Ride: $${commission.rideAmount.toFixed(2)} | ` +
             `Platform Fee: $0.00 (Company pays monthly) | ` +
             `Driver Earns: $${commission.driverEarnings.toFixed(2)}`;
    }
  }
}

export default CommissionService;

