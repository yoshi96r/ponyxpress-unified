import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ErrorBoundary } from '../components';
import { Colors } from '../constants';

// Import Screens
import HomeScreen from '../screens/HomeScreen';
import ServicesScreen from '../screens/ServicesScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';

// Service Screens - Rideshare
import RideshareScreen from '../screens/services/RideshareScreen';
import RideshareBookingScreen from '../screens/services/RideshareBookingScreen';
import RideshareOptionsScreen from '../screens/services/RideshareOptionsScreen';
import ScheduledRideScreen from '../screens/services/ScheduledRideScreen';
import RideshareTippingScreen from '../screens/services/RideshareTippingScreen';
import RideshareRatingScreen from '../screens/services/RideshareRatingScreen';

// Service Screens - Food Delivery
import FoodScreen from '../screens/services/FoodScreen';
import FoodMenuScreen from '../screens/services/FoodMenuScreen';
import RestaurantMenuScreen from '../screens/services/RestaurantMenuScreen';
import MenuItemCustomizationScreen from '../screens/services/MenuItemCustomizationScreen';

// Service Screens - Courier
import CourierScreen from '../screens/services/CourierScreen';
import CourierBookingScreen from '../screens/services/CourierBookingScreen';
import QRCodeScannerScreen from '../screens/services/QRCodeScannerScreen';
import SignatureCaptureScreen from '../screens/services/SignatureCaptureScreen';

// Service Screens - Pet & Business
import PetScreen from '../screens/services/PetScreen';
import PetBookingScreen from '../screens/services/PetBookingScreen';
import BusinessScreen from '../screens/services/BusinessScreen';
import BusinessBookingScreen from '../screens/services/BusinessBookingScreen';

// Common Screens
import LocationPickerScreen from '../screens/common/LocationPickerScreen';
import PaymentScreen from '../screens/common/PaymentScreen';
import OrderConfirmationScreen from '../screens/common/OrderConfirmationScreen';
import OrderTrackingScreen from '../screens/common/OrderTrackingScreen';
import OrderHistoryScreen from '../screens/common/OrderHistoryScreen';
import OrderDetailsScreen from '../screens/common/OrderDetailsScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';

// Profile Screens
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import SavedAddressesScreen from '../screens/profile/SavedAddressesScreen';
import PaymentMethodsScreen from '../screens/profile/PaymentMethodsScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <ErrorBoundary>
      <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.primary,
          },
          headerTintColor: Colors.white,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          headerBackTitleVisible: false,
        }}
      >
        {/* Main Screens */}
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'FairFlow' }}
        />
        <Stack.Screen 
          name="Services" 
          component={ServicesScreen} 
          options={{ title: 'Services' }}
        />
        <Stack.Screen 
          name="Profile" 
          component={ProfileScreen} 
          options={{ title: 'Profile' }}
        />
        
        {/* Auth Screens */}
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ title: 'Login' }}
        />
        <Stack.Screen 
          name="Register" 
          component={RegisterScreen} 
          options={{ title: 'Sign Up' }}
        />
        <Stack.Screen 
          name="ForgotPassword" 
          component={ForgotPasswordScreen} 
          options={{ title: 'Forgot Password' }}
        />
        <Stack.Screen 
          name="ResetPassword" 
          component={ResetPasswordScreen} 
          options={{ title: 'Reset Password' }}
        />
        
        {/* Rideshare Service Screens */}
        <Stack.Screen 
          name="Rideshare" 
          component={RideshareScreen} 
          options={{ title: 'Rideshare' }}
        />
        <Stack.Screen 
          name="RideshareOptions" 
          component={RideshareOptionsScreen} 
          options={{ title: 'Choose Ride Type' }}
        />
        <Stack.Screen 
          name="RideshareBooking" 
          component={RideshareBookingScreen} 
          options={{ title: 'Book Ride' }}
        />
        <Stack.Screen 
          name="ScheduledRide" 
          component={ScheduledRideScreen} 
          options={{ title: 'Schedule Ride' }}
        />
        <Stack.Screen 
          name="RideshareTipping" 
          component={RideshareTippingScreen} 
          options={{ title: 'Add Tip' }}
        />
        <Stack.Screen 
          name="RideshareRating" 
          component={RideshareRatingScreen} 
          options={{ title: 'Rate Your Ride' }}
        />
        
        {/* Food Delivery Service Screens */}
        <Stack.Screen 
          name="Food" 
          component={FoodScreen} 
          options={{ title: 'Food Delivery' }}
        />
        <Stack.Screen 
          name="FoodMenu" 
          component={FoodMenuScreen} 
          options={{ title: 'Restaurants' }}
        />
        <Stack.Screen 
          name="RestaurantMenu" 
          component={RestaurantMenuScreen} 
          options={{ title: 'Menu' }}
        />
        <Stack.Screen 
          name="MenuItemCustomization" 
          component={MenuItemCustomizationScreen} 
          options={{ title: 'Customize Item' }}
        />
        
        {/* Courier Service Screens */}
        <Stack.Screen 
          name="Courier" 
          component={CourierScreen} 
          options={{ title: 'Courier Service' }}
        />
        <Stack.Screen 
          name="CourierBooking" 
          component={CourierBookingScreen} 
          options={{ title: 'Book Courier' }}
        />
        <Stack.Screen 
          name="QRCodeScanner" 
          component={QRCodeScannerScreen} 
          options={{ title: 'Scan Package' }}
        />
        <Stack.Screen 
          name="SignatureCapture" 
          component={SignatureCaptureScreen} 
          options={{ title: 'Delivery Confirmation' }}
        />
        
        {/* Pet Transport Service Screens */}
        <Stack.Screen 
          name="Pet" 
          component={PetScreen} 
          options={{ title: 'Pet Transport' }}
        />
        <Stack.Screen 
          name="PetBooking" 
          component={PetBookingScreen} 
          options={{ title: 'Book Pet Transport' }}
        />
        
        {/* Business Logistics Service Screens */}
        <Stack.Screen 
          name="Business" 
          component={BusinessScreen} 
          options={{ title: 'Business Logistics' }}
        />
        <Stack.Screen 
          name="BusinessBooking" 
          component={BusinessBookingScreen} 
          options={{ title: 'Book Business Service' }}
        />
        
        {/* Common Screens */}
        <Stack.Screen 
          name="LocationPicker" 
          component={LocationPickerScreen} 
          options={{ title: 'Select Location' }}
        />
        <Stack.Screen 
          name="Payment" 
          component={PaymentScreen} 
          options={{ title: 'Payment' }}
        />
        <Stack.Screen 
          name="OrderConfirmation" 
          component={OrderConfirmationScreen} 
          options={{ title: 'Order Confirmed' }}
        />
        <Stack.Screen 
          name="OrderTracking" 
          component={OrderTrackingScreen} 
          options={{ title: 'Track Order' }}
        />
        <Stack.Screen 
          name="OrderHistory" 
          component={OrderHistoryScreen} 
          options={{ title: 'Order History' }}
        />
        <Stack.Screen 
          name="OrderDetails" 
          component={OrderDetailsScreen} 
          options={{ title: 'Order Details' }}
        />
        <Stack.Screen 
          name="Notifications" 
          component={NotificationsScreen} 
          options={{ title: 'Notifications' }}
        />
        
        {/* Profile Screens */}
        <Stack.Screen 
          name="EditProfile" 
          component={EditProfileScreen} 
          options={{ title: 'Edit Profile' }}
        />
        <Stack.Screen 
          name="SavedAddresses" 
          component={SavedAddressesScreen} 
          options={{ title: 'Saved Addresses' }}
        />
        <Stack.Screen 
          name="PaymentMethods" 
          component={PaymentMethodsScreen} 
          options={{ title: 'Payment Methods' }}
        />
        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen} 
          options={{ title: 'Settings' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
    </ErrorBoundary>
  );
};

export default AppNavigator;
