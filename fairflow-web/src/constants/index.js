// FairFlow Design System - Main Export
export { Colors } from './Colors';
export { Typography } from './Typography';
export { Spacing } from './Spacing';

// Service Types
export const ServiceTypes = {
  RIDESHARE: 'rideshare',
  FOOD: 'food',
  COURIER: 'courier',
  PET: 'pet',
  BUSINESS: 'business',
};

// Order Status
export const OrderStatus = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

// Payment Methods
export const PaymentMethods = {
  CREDIT_CARD: 'credit_card',
  DEBIT_CARD: 'debit_card',
  PAYPAL: 'paypal',
  APPLE_PAY: 'apple_pay',
  GOOGLE_PAY: 'google_pay',
  CASH: 'cash',
};

// Vehicle Types for Rideshare
export const VehicleTypes = {
  ECONOMY: 'economy',
  COMFORT: 'comfort',
  PREMIUM: 'premium',
  SUV: 'suv',
  XL: 'xl',
};

// Package Sizes for Courier
export const PackageSizes = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large',
  EXTRA_LARGE: 'extra_large',
};

// Pet Types
export const PetTypes = {
  DOG: 'dog',
  CAT: 'cat',
  BIRD: 'bird',
  RABBIT: 'rabbit',
  OTHER: 'other',
};

// Business Service Types
export const BusinessServiceTypes = {
  SAME_DAY: 'same_day',
  NEXT_DAY: 'next_day',
  SCHEDULED: 'scheduled',
  BULK: 'bulk',
  FREIGHT: 'freight',
};
