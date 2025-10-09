import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, TextInput } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './';

const InventoryManager = ({ warehouseId, onInventoryUpdate }) => {
  const [inventory, setInventory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    loadInventory();
  }, [warehouseId]);

  const loadInventory = async () => {
    try {
      setIsLoading(true);
      // Mock inventory data - in real app, fetch from API
      const mockInventory = [
        {
          id: 'INV001',
          sku: 'PKG-BOX-SM',
          name: 'Small Shipping Box',
          category: 'packaging',
          quantity: 150,
          minStock: 50,
          maxStock: 500,
          location: 'A1-B2-C3',
          cost: 2.50,
          supplier: 'BoxCorp Inc',
          lastRestocked: '2024-01-15',
          status: 'in_stock'
        },
        {
          id: 'INV002',
          sku: 'PKG-BOX-MD',
          name: 'Medium Shipping Box',
          category: 'packaging',
          quantity: 25,
          minStock: 30,
          maxStock: 300,
          location: 'A1-B2-C4',
          cost: 3.75,
          supplier: 'BoxCorp Inc',
          lastRestocked: '2024-01-10',
          status: 'low_stock'
        },
        {
          id: 'INV003',
          sku: 'LBL-4X6',
          name: '4x6 Shipping Labels',
          category: 'labels',
          quantity: 2500,
          minStock: 1000,
          maxStock: 5000,
          location: 'B2-C1-D1',
          cost: 0.05,
          supplier: 'LabelPro',
          lastRestocked: '2024-01-20',
          status: 'in_stock'
        },
        {
          id: 'INV004',
          sku: 'TAPE-PACK',
          name: 'Packing Tape Roll',
          category: 'supplies',
          quantity: 5,
          minStock: 20,
          maxStock: 100,
          location: 'C1-D2-E1',
          cost: 4.25,
          supplier: 'TapeMaster',
          lastRestocked: '2024-01-05',
          status: 'critical'
        },
        {
          id: 'INV005',
          sku: 'BUBBLE-WRAP',
          name: 'Bubble Wrap Roll',
          category: 'protection',
          quantity: 45,
          minStock: 25,
          maxStock: 100,
          location: 'C2-D1-E2',
          cost: 12.50,
          supplier: 'ProtectPack',
          lastRestocked: '2024-01-18',
          status: 'in_stock'
        }
      ];
      
      setInventory(mockInventory);
      onInventoryUpdate?.(mockInventory);
    } catch (error) {
      Alert.alert('Error', 'Failed to load inventory data');
    } finally {
      setIsLoading(false);
    }
  };

  const updateStock = (itemId, newQuantity) => {
    const updatedInventory = inventory.map(item => {
      if (item.id === itemId) {
        let status = 'in_stock';
        if (newQuantity <= item.minStock * 0.5) status = 'critical';
        else if (newQuantity <= item.minStock) status = 'low_stock';
        else if (newQuantity >= item.maxStock) status = 'overstock';
        
        return { ...item, quantity: newQuantity, status };
      }
      return item;
    });
    
    setInventory(updatedInventory);
    onInventoryUpdate?.(updatedInventory);
  };

  const reorderItem = (item) => {
    Alert.alert(
      'Reorder Item',
      `Create purchase order for ${item.name}?\n\nSuggested quantity: ${item.maxStock - item.quantity} units`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create PO',
          onPress: () => {
            Alert.alert('Purchase Order', `Purchase order created for ${item.name}`);
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return Colors.error;
      case 'low_stock': return Colors.warning;
      case 'overstock': return Colors.info;
      default: return Colors.success;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'critical': return 'CRITICAL';
      case 'low_stock': return 'LOW STOCK';
      case 'overstock': return 'OVERSTOCK';
      default: return 'IN STOCK';
    }
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...new Set(inventory.map(item => item.category))];

  const renderInventoryItem = ({ item }) => (
    <Card style={styles.inventoryCard}>
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemSku}>SKU: {item.sku}</Text>
          <Text style={styles.itemLocation}>Location: {item.location}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>

      <View style={styles.stockInfo}>
        <View style={styles.stockRow}>
          <Text style={styles.stockLabel}>Current Stock:</Text>
          <Text style={styles.stockValue}>{item.quantity} units</Text>
        </View>
        <View style={styles.stockRow}>
          <Text style={styles.stockLabel}>Min/Max:</Text>
          <Text style={styles.stockValue}>{item.minStock}/{item.maxStock}</Text>
        </View>
        <View style={styles.stockRow}>
          <Text style={styles.stockLabel}>Unit Cost:</Text>
          <Text style={styles.stockValue}>${item.cost}</Text>
        </View>
        <View style={styles.stockRow}>
          <Text style={styles.stockLabel}>Last Restocked:</Text>
          <Text style={styles.stockValue}>{item.lastRestocked}</Text>
        </View>
      </View>

      <View style={styles.itemActions}>
        <Button
          title="Adjust Stock"
          onPress={() => {
            Alert.prompt(
              'Adjust Stock',
              `Current quantity: ${item.quantity}\nEnter new quantity:`,
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Update',
                  onPress: (value) => {
                    const newQty = parseInt(value);
                    if (!isNaN(newQty) && newQty >= 0) {
                      updateStock(item.id, newQty);
                    }
                  }
                }
              ],
              'plain-text',
              item.quantity.toString()
            );
          }}
          size="small"
          style={styles.actionButton}
        />
        
        {(item.status === 'critical' || item.status === 'low_stock') && (
          <Button
            title="Reorder"
            onPress={() => reorderItem(item)}
            variant="outline"
            size="small"
            style={styles.actionButton}
          />
        )}
      </View>
    </Card>
  );

  const renderCategoryFilter = () => (
    <View style={styles.filterContainer}>
      <Text style={styles.filterLabel}>Category:</Text>
      <View style={styles.categoryButtons}>
        {categories.map(category => (
          <Button
            key={category}
            title={category.charAt(0).toUpperCase() + category.slice(1)}
            onPress={() => setSelectedCategory(category)}
            variant={selectedCategory === category ? 'primary' : 'outline'}
            size="small"
            style={styles.categoryButton}
          />
        ))}
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading inventory...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Inventory Management</Text>
        <Text style={styles.subtitle}>
          Track and manage warehouse inventory levels
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or SKU..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {renderCategoryFilter()}

      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{inventory.length}</Text>
          <Text style={styles.summaryLabel}>Total Items</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: Colors.error }]}>
            {inventory.filter(i => i.status === 'critical').length}
          </Text>
          <Text style={styles.summaryLabel}>Critical</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: Colors.warning }]}>
            {inventory.filter(i => i.status === 'low_stock').length}
          </Text>
          <Text style={styles.summaryLabel}>Low Stock</Text>
        </View>
      </View>

      <FlatList
        data={filteredInventory}
        renderItem={renderInventoryItem}
        keyExtractor={item => item.id}
        style={styles.inventoryList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  searchContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: Spacing.sm,
    fontSize: Typography.fontSize.base,
  },
  filterContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  categoryButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  categoryButton: {
    minWidth: 80,
  },
  summaryContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  inventoryList: {
    flex: 1,
    padding: Spacing.sm,
  },
  inventoryCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  itemSku: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  itemLocation: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 4,
  },
  statusText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  stockInfo: {
    marginBottom: Spacing.md,
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  stockLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  stockValue: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
  },
  itemActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
});

export default InventoryManager;
