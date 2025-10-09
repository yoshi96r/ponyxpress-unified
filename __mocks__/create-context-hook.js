// Mock for @nkzw/create-context-hook
const React = require('react');

const createContextHook = (hookFunction) => {
  const Context = React.createContext(undefined);

  const Provider = ({ children }) => {
    const value = hookFunction();
    return React.createElement(Context.Provider, { value }, children);
  };

  const useContext = () => {
    const context = React.useContext(Context);
    if (context === undefined) {
      throw new Error('useContext must be used within a Provider');
    }
    return context;
  };

  return [Provider, useContext];
};

module.exports = createContextHook;
