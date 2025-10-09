// Mock for React Native to avoid Flow syntax parsing issues
const React = require('react');

// Mock React Native components
const View = ({ children, ...props }) => React.createElement('div', props, children);
const Text = ({ children, ...props }) => React.createElement('span', props, children);
const TextInput = (props) => React.createElement('input', props);
const TouchableOpacity = ({ children, onPress, ...props }) => 
  React.createElement('button', { ...props, onClick: onPress }, children);
const ScrollView = ({ children, ...props }) => React.createElement('div', props, children);
const Image = (props) => React.createElement('img', props);
const SafeAreaView = ({ children, ...props }) => React.createElement('div', props, children);
const FlatList = ({ data, renderItem, keyExtractor, ...props }) => {
  const items = data ? data.map((item, index) => {
    const key = keyExtractor ? keyExtractor(item, index) : index;
    return React.createElement('div', { key }, renderItem({ item, index }));
  }) : [];
  return React.createElement('div', props, items);
};

// Mock React Native APIs
const Alert = {
  alert: jest.fn(),
  prompt: jest.fn(),
};

const Dimensions = {
  get: jest.fn(() => ({ width: 375, height: 667 })),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
};

const Platform = {
  OS: 'ios',
  Version: '14.0',
  select: jest.fn((obj) => obj.ios || obj.default),
};

const StyleSheet = {
  create: jest.fn((styles) => styles),
  flatten: jest.fn((style) => style),
  absoluteFill: {},
  hairlineWidth: 1,
};

const Animated = {
  View: View,
  Text: Text,
  Image: Image,
  ScrollView: ScrollView,
  Value: jest.fn(() => ({
    setValue: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    removeAllListeners: jest.fn(),
    stopAnimation: jest.fn(),
    resetAnimation: jest.fn(),
    interpolate: jest.fn(() => ({ setValue: jest.fn() })),
  })),
  timing: jest.fn(() => ({
    start: jest.fn(),
    stop: jest.fn(),
    reset: jest.fn(),
  })),
  spring: jest.fn(() => ({
    start: jest.fn(),
    stop: jest.fn(),
    reset: jest.fn(),
  })),
  decay: jest.fn(() => ({
    start: jest.fn(),
    stop: jest.fn(),
    reset: jest.fn(),
  })),
  sequence: jest.fn(),
  parallel: jest.fn(),
  stagger: jest.fn(),
  loop: jest.fn(),
  delay: jest.fn(),
  createAnimatedComponent: jest.fn((component) => component),
};

const Easing = {
  linear: jest.fn(),
  ease: jest.fn(),
  quad: jest.fn(),
  cubic: jest.fn(),
  poly: jest.fn(),
  sin: jest.fn(),
  circle: jest.fn(),
  exp: jest.fn(),
  elastic: jest.fn(),
  back: jest.fn(),
  bounce: jest.fn(),
  bezier: jest.fn(),
  in: jest.fn(),
  out: jest.fn(),
  inOut: jest.fn(),
};

const Keyboard = {
  addListener: jest.fn(),
  removeListener: jest.fn(),
  removeAllListeners: jest.fn(),
  dismiss: jest.fn(),
};

const Linking = {
  openURL: jest.fn(),
  canOpenURL: jest.fn(() => Promise.resolve(true)),
  getInitialURL: jest.fn(() => Promise.resolve(null)),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
};

const AppState = {
  currentState: 'active',
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
};

const NetInfo = {
  isConnected: {
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    fetch: jest.fn(() => Promise.resolve(true)),
  },
  getConnectionInfo: jest.fn(() => Promise.resolve({ type: 'wifi' })),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
};

const PanResponder = {
  create: jest.fn(() => ({
    panHandlers: {},
  })),
};

const PermissionsAndroid = {
  PERMISSIONS: {},
  RESULTS: {
    GRANTED: 'granted',
    DENIED: 'denied',
    NEVER_ASK_AGAIN: 'never_ask_again',
  },
  request: jest.fn(() => Promise.resolve('granted')),
  requestMultiple: jest.fn(() => Promise.resolve({})),
  check: jest.fn(() => Promise.resolve('granted')),
};

const BackHandler = {
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  exitApp: jest.fn(),
};

const DeviceEventEmitter = {
  addListener: jest.fn(),
  removeListener: jest.fn(),
  removeAllListeners: jest.fn(),
  emit: jest.fn(),
};

const NativeEventEmitter = jest.fn(() => ({
  addListener: jest.fn(),
  removeListener: jest.fn(),
  removeAllListeners: jest.fn(),
  emit: jest.fn(),
}));

const NativeModules = {};

const findNodeHandle = jest.fn();

const processColor = jest.fn((color) => color);

const requireNativeComponent = jest.fn((name) => name);

const UIManager = {
  measure: jest.fn(),
  measureInWindow: jest.fn(),
  measureLayout: jest.fn(),
  measureLayoutRelativeToParent: jest.fn(),
  focus: jest.fn(),
  blur: jest.fn(),
  createView: jest.fn(),
  updateView: jest.fn(),
  removeSubviewsFromContainerWithID: jest.fn(),
  replaceExistingNonRootView: jest.fn(),
  setChildren: jest.fn(),
  manageChildren: jest.fn(),
  setLayoutAnimationEnabledExperimental: jest.fn(),
  configureNextLayoutAnimation: jest.fn(),
  dispatchViewManagerCommand: jest.fn(),
  showPopupMenu: jest.fn(),
  dismissPopupMenu: jest.fn(),
};

const PixelRatio = {
  get: jest.fn(() => 2),
  getFontScale: jest.fn(() => 1),
  getPixelSizeForLayoutSize: jest.fn((size) => size * 2),
  roundToNearestPixel: jest.fn((size) => size),
};

const StatusBar = {
  setBarStyle: jest.fn(),
  setBackgroundColor: jest.fn(),
  setHidden: jest.fn(),
  setNetworkActivityIndicatorVisible: jest.fn(),
  setTranslucent: jest.fn(),
  currentHeight: 20,
};

const Vibration = {
  vibrate: jest.fn(),
  cancel: jest.fn(),
};

const InteractionManager = {
  runAfterInteractions: jest.fn((callback) => {
    callback();
    return { cancel: jest.fn() };
  }),
  createInteractionHandle: jest.fn(),
  clearInteractionHandle: jest.fn(),
  setDeadline: jest.fn(),
};

const AccessibilityInfo = {
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  announceForAccessibility: jest.fn(),
  fetch: jest.fn(() => Promise.resolve(false)),
  isBoldTextEnabled: jest.fn(() => Promise.resolve(false)),
  isGrayscaleEnabled: jest.fn(() => Promise.resolve(false)),
  isInvertColorsEnabled: jest.fn(() => Promise.resolve(false)),
  isReduceMotionEnabled: jest.fn(() => Promise.resolve(false)),
  isReduceTransparencyEnabled: jest.fn(() => Promise.resolve(false)),
  isScreenReaderEnabled: jest.fn(() => Promise.resolve(false)),
  setAccessibilityFocus: jest.fn(),
};

module.exports = {
  // Components
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  FlatList,
  
  // APIs
  Alert,
  Dimensions,
  Platform,
  StyleSheet,
  Animated,
  Easing,
  Keyboard,
  Linking,
  AppState,
  NetInfo,
  PanResponder,
  PermissionsAndroid,
  BackHandler,
  DeviceEventEmitter,
  NativeEventEmitter,
  NativeModules,
  findNodeHandle,
  processColor,
  requireNativeComponent,
  UIManager,
  PixelRatio,
  StatusBar,
  Vibration,
  InteractionManager,
  AccessibilityInfo,
};
