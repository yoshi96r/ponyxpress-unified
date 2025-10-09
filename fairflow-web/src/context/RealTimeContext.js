import React, { createContext, useContext, useReducer } from 'react';

const RealTimeContext = createContext();

const initialState = {
  isConnected: false,
  activeOrders: new Map(),
  driverLocations: new Map(),
  chatMessages: new Map(),
  notifications: []
};

function realTimeReducer(state, action) {
  switch (action.type) {
    case 'SET_CONNECTED':
      return { ...state, isConnected: action.payload };
    default:
      return state;
  }
}

export const RealTimeProvider = ({ children }) => {
  const [state, dispatch] = useReducer(realTimeReducer, initialState);
  
  const actions = {
    subscribeToOrder: () => {},
    unsubscribeFromOrder: () => {},
    sendChatMessage: () => {}
  };

  return (
    <RealTimeContext.Provider value={{ state, actions }}>
      {children}
    </RealTimeContext.Provider>
  );
};

export const useRealTime = () => {
  const context = useContext(RealTimeContext);
  if (!context) {
    throw new Error('useRealTime must be used within RealTimeProvider');
  }
  return context;
};
