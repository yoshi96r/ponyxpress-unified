import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants';
import { Button, Card } from '../../components';

const SavedAddressesScreen = ({ navigation }) => {
  const [addresses, setAddresses] = useState([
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
  ]);

  const handleAddAddress = () => {
    navigation.navigate('LocationPicker', {
      type: 'new_address',
      returnScreen: 'SavedAddresses',
    });
  };

  const handleEditAddress = (address) => {
    Alert.alert(
      'Edit Address',
      'Address editing functionality would be implemented here.',
      [{ text: 'OK' }]
    );
  };

  const handleDeleteAddress = (addressId) => {
    Alert.alert(
      'Delete Address',
      'Are you sure you want to delete this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setAddresses(addresses.filter(addr => addr.id !== addressId));
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.title}>Saved Addresses</Text>
          <Text style={styles.subtitle}>
            Manage your frequently used addresses for faster booking
          </Text>

          {addresses.map((address) => (
            <Card key={address.id} style={styles.addressCard}>
              <View style={styles.addressContent}>
                <View style={styles.addressLeft}>
                  <Text style={styles.addressIcon}>{address.icon}</Text>
                  <View style={styles.addressInfo}>
                    <View style={styles.addressHeader}>
                      <Text style={styles.addressName}>{address.name}</Text>
                      {address.isDefault && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultText}>Default</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.addressText}>{address.address}</Text>
                  </View>
                </View>
                
                <View style={styles.addressActions}>
                  <Button
                    title="Edit"
                    onPress={() => handleEditAddress(address)}
                    variant="ghost"
                    size="small"
                  />
                  <Button
                    title="Delete"
                    onPress={() => handleDeleteAddress(address.id)}
                    variant="ghost"
                    size="small"
                    style={styles.deleteButton}
                  />
                </View>
              </View>
            </Card>
          ))}

          <Button
            title="+ Add New Address"
            onPress={handleAddAddress}
            variant="outline"
            size="large"
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: Spacing.xl,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.base,
  },
  addressCard: {
    marginBottom: Spacing.lg,
  },
  addressContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  addressIcon: {
    fontSize: 24,
    marginRight: Spacing.lg,
  },
  addressInfo: {
    flex: 1,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  addressName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginRight: Spacing.md,
  },
  defaultBadge: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
  },
  defaultText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  addressText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  addressActions: {
    flexDirection: 'column',
  },
  deleteButton: {
    marginTop: Spacing.xs,
  },
});

export default SavedAddressesScreen;
