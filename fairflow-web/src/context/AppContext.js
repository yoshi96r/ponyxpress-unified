import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Initial state
const initialState = {
  // User state
  user: null,
  isAuthenticated: false,
  isLoading: false,
  
  // App state
  selectedService: null,
  currentOrder: null,
  orderHistory: [],
  savedAddresses: [
    {
      id: 1,
      name: 'Home',
      address: '123 Main St, New York, NY 10001',
      icon: '🏠',
      isDefault: true,
    },
    {
      id: 2,
      name: 'Work',
      address: '456 Business Ave, New York, NY 10002',
      icon: '🏢',
      isDefault: false,
    },
  ],
  paymentMethods: [
    {
      id: 1,
      type: 'credit_card',
      name: 'Visa ending in 1234',
      icon: '💳',
      isDefault: true,
      expiryDate: '12/25',
    },
    {
      id: 2,
      type: 'paypal',
      name: 'PayPal',
      icon: '🅿️',
      isDefault: false,
      email: 'user@example.com',
    },
  ],
  
  // Settings
  settings: {
    pushNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
    locationServices: true,
    darkMode: false,
    biometricAuth: true,
  },
  
  // Cart for food orders
  cart: [],
  
  // Error handling
  error: null,
};

// Action types
export const ActionTypes = {
  // User actions
  SET_USER: 'SET_USER',
  SET_AUTHENTICATED: 'SET_AUTHENTICATED',
  SET_LOADING: 'SET_LOADING',
  LOGOUT: 'LOGOUT',
  
  // App actions
  SET_SELECTED_SERVICE: 'SET_SELECTED_SERVICE',
  SET_CURRENT_ORDER: 'SET_CURRENT_ORDER',
  ADD_ORDER_TO_HISTORY: 'ADD_ORDER_TO_HISTORY',
  
  // Address actions
  ADD_ADDRESS: 'ADD_ADDRESS',
  UPDATE_ADDRESS: 'UPDATE_ADDRESS',
  DELETE_ADDRESS: 'DELETE_ADDRESS',
  SET_DEFAULT_ADDRESS: 'SET_DEFAULT_ADDRESS',
  
  // Payment actions
  ADD_PAYMENT_METHOD: 'ADD_PAYMENT_METHOD',
  UPDATE_PAYMENT_METHOD: 'UPDATE_PAYMENT_METHOD',
  DELETE_PAYMENT_METHOD: 'DELETE_PAYMENT_METHOD',
  SET_DEFAULT_PAYMENT_METHOD: 'SET_DEFAULT_PAYMENT_METHOD',
  
  // Settings actions
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  
  // Cart actions
  ADD_TO_CART: 'ADD_TO_CART',
  REMOVE_FROM_CART: 'REMOVE_FROM_CART',
  CLEAR_CART: 'CLEAR_CART',
  UPDATE_CART_ITEM: 'UPDATE_CART_ITEM',
  
  // Error actions
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case ActionTypes.SET_USER:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
      };
      
    case ActionTypes.SET_AUTHENTICATED:
      return {
        ...state,
        isAuthenticated: action.payload,
      };
      
    case ActionTypes.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
      
    case ActionTypes.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        currentOrder: null,
        cart: [],
      };
      
    case ActionTypes.SET_SELECTED_SERVICE:
      return {
        ...state,
        selectedService: action.payload,
      };
      
    case ActionTypes.SET_CURRENT_ORDER:
      return {
        ...state,
        currentOrder: action.payload,
      };
      
    case ActionTypes.ADD_ORDER_TO_HISTORY:
      return {
        ...state,
        orderHistory: [action.payload, ...state.orderHistory],
        currentOrder: null,
      };
      
    case ActionTypes.ADD_ADDRESS:
      return {
        ...state,
        savedAddresses: [...state.savedAddresses, action.payload],
      };
      
    case ActionTypes.UPDATE_ADDRESS:
      return {
        ...state,
        savedAddresses: state.savedAddresses.map(addr =>
          addr.id === action.payload.id ? action.payload : addr
        ),
      };
      
    case ActionTypes.DELETE_ADDRESS:
      return {
        ...state,
        savedAddresses: state.savedAddresses.filter(addr => addr.id !== action.payload),
      };
      
    case ActionTypes.SET_DEFAULT_ADDRESS:
      return {
        ...state,
        savedAddresses: state.savedAddresses.map(addr => ({
          ...addr,
          isDefault: addr.id === action.payload,
        })),
      };
      
    case ActionTypes.ADD_PAYMENT_METHOD:
      return {
        ...state,
        paymentMethods: [...state.paymentMethods, action.payload],
      };
      
    case ActionTypes.UPDATE_PAYMENT_METHOD:
      return {
        ...state,
        paymentMethods: state.paymentMethods.map(method =>
          method.id === action.payload.id ? action.payload : method
        ),
      };
      
    case ActionTypes.DELETE_PAYMENT_METHOD:
      return {
        ...state,
        paymentMethods: state.paymentMethods.filter(method => method.id !== action.payload),
      };
      
    case ActionTypes.SET_DEFAULT_PAYMENT_METHOD:
      return {
        ...state,
        paymentMethods: state.paymentMethods.map(method => ({
          ...method,
          isDefault: method.id === action.payload,
        })),
      };
      
    case ActionTypes.UPDATE_SETTINGS:
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload,
        },
      };
      
    case ActionTypes.ADD_TO_CART:
      return {
        ...state,
        cart: [...state.cart, { ...action.payload, cartId: Date.now() }],
      };
      
    case ActionTypes.REMOVE_FROM_CART:
      return {
        ...state,
        cart: state.cart.filter(item => item.cartId !== action.payload),
      };
      
    case ActionTypes.CLEAR_CART:
      return {
        ...state,
        cart: [],
      };
      
    case ActionTypes.UPDATE_CART_ITEM:
      return {
        ...state,
        cart: state.cart.map(item =>
          item.cartId === action.payload.cartId ? action.payload : item
        ),
      };
      
    case ActionTypes.SET_ERROR:
      return {
        ...state,
        error: action.payload,
      };
      
    case ActionTypes.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };
      
    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  
  // Load persisted data on app start
  useEffect(() => {
    loadPersistedData();
  }, []);
  
  // Save data to AsyncStorage when state changes
  useEffect(() => {
    saveDataToStorage();
  }, [state.user, state.savedAddresses, state.paymentMethods, state.settings, state.orderHistory]);
  
  const loadPersistedData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const addressesData = await AsyncStorage.getItem('savedAddresses');
      const paymentsData = await AsyncStorage.getItem('paymentMethods');
      const settingsData = await AsyncStorage.getItem('settings');
      const historyData = await AsyncStorage.getItem('orderHistory');
      
      if (userData) {
        dispatch({ type: ActionTypes.SET_USER, payload: JSON.parse(userData) });
      }
      
      if (addressesData) {
        dispatch({ type: ActionTypes.SET_SAVED_ADDRESSES, payload: JSON.parse(addressesData) });
      }
      
      if (paymentsData) {
        dispatch({ type: ActionTypes.SET_PAYMENT_METHODS, payload: JSON.parse(paymentsData) });
      }
      
      if (settingsData) {
        dispatch({ type: ActionTypes.UPDATE_SETTINGS, payload: JSON.parse(settingsData) });
      }
      
      if (historyData) {
        dispatch({ type: ActionTypes.SET_ORDER_HISTORY, payload: JSON.parse(historyData) });
      }
    } catch (error) {
      console.error('Error loading persisted data:', error);
    }
  };
  
  const saveDataToStorage = async () => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(state.user));
      await AsyncStorage.setItem('savedAddresses', JSON.stringify(state.savedAddresses));
      await AsyncStorage.setItem('paymentMethods', JSON.stringify(state.paymentMethods));
      await AsyncStorage.setItem('settings', JSON.stringify(state.settings));
      await AsyncStorage.setItem('orderHistory', JSON.stringify(state.orderHistory));
    } catch (error) {
      console.error('Error saving data to storage:', error);
    }
  };
  
  // Action creators
  const actions = {
    // User actions
    setUser: (user) => dispatch({ type: ActionTypes.SET_USER, payload: user }),
    setAuthenticated: (isAuth) => dispatch({ type: ActionTypes.SET_AUTHENTICATED, payload: isAuth }),
    setLoading: (loading) => dispatch({ type: ActionTypes.SET_LOADING, payload: loading }),
    logout: () => dispatch({ type: ActionTypes.LOGOUT }),
    
    // App actions
    setSelectedService: (service) => dispatch({ type: ActionTypes.SET_SELECTED_SERVICE, payload: service }),
    setCurrentOrder: (order) => dispatch({ type: ActionTypes.SET_CURRENT_ORDER, payload: order }),
    addOrderToHistory: (order) => dispatch({ type: ActionTypes.ADD_ORDER_TO_HISTORY, payload: order }),
    
    // Address actions
    addAddress: (address) => dispatch({ type: ActionTypes.ADD_ADDRESS, payload: address }),
    updateAddress: (address) => dispatch({ type: ActionTypes.UPDATE_ADDRESS, payload: address }),
    deleteAddress: (addressId) => dispatch({ type: ActionTypes.DELETE_ADDRESS, payload: addressId }),
    setDefaultAddress: (addressId) => dispatch({ type: ActionTypes.SET_DEFAULT_ADDRESS, payload: addressId }),
    
    // Payment actions
    addPaymentMethod: (method) => dispatch({ type: ActionTypes.ADD_PAYMENT_METHOD, payload: method }),
    updatePaymentMethod: (method) => dispatch({ type: ActionTypes.UPDATE_PAYMENT_METHOD, payload: method }),
    deletePaymentMethod: (methodId) => dispatch({ type: ActionTypes.DELETE_PAYMENT_METHOD, payload: methodId }),
    setDefaultPaymentMethod: (methodId) => dispatch({ type: ActionTypes.SET_DEFAULT_PAYMENT_METHOD, payload: methodId }),
    
    // Settings actions
    updateSettings: (settings) => dispatch({ type: ActionTypes.UPDATE_SETTINGS, payload: settings }),
    
    // Cart actions
    addToCart: (item) => dispatch({ type: ActionTypes.ADD_TO_CART, payload: item }),
    removeFromCart: (cartId) => dispatch({ type: ActionTypes.REMOVE_FROM_CART, payload: cartId }),
    clearCart: () => dispatch({ type: ActionTypes.CLEAR_CART }),
    updateCartItem: (item) => dispatch({ type: ActionTypes.UPDATE_CART_ITEM, payload: item }),
    
    // Error actions
    setError: (error) => dispatch({ type: ActionTypes.SET_ERROR, payload: error }),
    clearError: () => dispatch({ type: ActionTypes.CLEAR_ERROR }),
  };
  
  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
