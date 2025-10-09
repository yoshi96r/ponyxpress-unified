// Mock for react-native-openvpn module
module.exports = {
  RNOpenVpn: {
    connect: jest.fn().mockResolvedValue(true),
    disconnect: jest.fn().mockResolvedValue(true),
    getStatus: jest.fn().mockResolvedValue('disconnected'),
    addVpnStateListener: jest.fn(),
    removeVpnStateListener: jest.fn(),
  }
};
