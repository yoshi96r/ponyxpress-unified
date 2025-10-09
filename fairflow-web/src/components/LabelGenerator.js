import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './';

const LabelGenerator = ({ packageData, onLabelGenerated }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [labelData, setLabelData] = useState(null);

  const generateLabel = async () => {
    try {
      setIsGenerating(true);
      
      // Generate tracking number if not exists
      const trackingNumber = packageData.trackingNumber || generateTrackingNumber();
      
      // Generate barcode data
      const barcodeData = generateBarcodeData(trackingNumber);
      
      // Create label data
      const label = {
        trackingNumber,
        barcodeData,
        senderInfo: packageData.senderInfo,
        recipientInfo: packageData.recipientInfo,
        serviceType: packageData.serviceType,
        weight: packageData.packageDetails.weight,
        dimensions: packageData.packageDetails.dimensions,
        specialInstructions: packageData.packageDetails.specialInstructions || '',
        generatedAt: new Date().toISOString(),
        labelFormat: 'standard', // 4x6 inches
      };
      
      setLabelData(label);
      onLabelGenerated?.(label);
      
      Alert.alert(
        'Label Generated',
        `Shipping label created for tracking number: ${trackingNumber}`,
        [
          { text: 'Print Label', onPress: () => printLabel(label) },
          { text: 'Save & Continue', style: 'default' }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to generate shipping label. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateTrackingNumber = () => {
    const prefix = 'FF'; // FairFlow prefix
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  };

  const generateBarcodeData = (trackingNumber) => {
    // Generate Code 128 barcode data
    return {
      type: 'CODE128',
      value: trackingNumber,
      format: 'svg',
      width: 2,
      height: 50,
      displayValue: true,
    };
  };

  const printLabel = (label) => {
    // In a real app, this would interface with a label printer
    Alert.alert(
      'Print Label',
      'Label sent to printer. Please ensure label printer is connected and has 4x6 inch labels loaded.',
      [{ text: 'OK' }]
    );
  };

  const renderLabelPreview = () => {
    if (!labelData) return null;

    return (
      <Card style={styles.labelPreview}>
        <Text style={styles.previewTitle}>Label Preview</Text>
        
        <View style={styles.labelHeader}>
          <Text style={styles.serviceType}>{labelData.serviceType.toUpperCase()}</Text>
          <Text style={styles.trackingNumber}>{labelData.trackingNumber}</Text>
        </View>

        <View style={styles.addressSection}>
          <View style={styles.addressBlock}>
            <Text style={styles.addressLabel}>FROM:</Text>
            <Text style={styles.addressName}>{labelData.senderInfo.name}</Text>
            <Text style={styles.addressText}>{labelData.senderInfo.address}</Text>
            <Text style={styles.addressText}>{labelData.senderInfo.phone}</Text>
          </View>

          <View style={styles.addressBlock}>
            <Text style={styles.addressLabel}>TO:</Text>
            <Text style={styles.addressName}>{labelData.recipientInfo.name}</Text>
            <Text style={styles.addressText}>{labelData.recipientInfo.address}</Text>
            <Text style={styles.addressText}>{labelData.recipientInfo.phone}</Text>
          </View>
        </View>

        <View style={styles.packageInfo}>
          <Text style={styles.packageText}>Weight: {labelData.weight} lbs</Text>
          <Text style={styles.packageText}>
            Dimensions: {labelData.dimensions.length}" x {labelData.dimensions.width}" x {labelData.dimensions.height}"
          </Text>
        </View>

        <View style={styles.barcodeSection}>
          <View style={styles.barcodePlaceholder}>
            <Text style={styles.barcodeText}>||||| |||| ||||| ||||</Text>
            <Text style={styles.barcodeValue}>{labelData.trackingNumber}</Text>
          </View>
        </View>

        <View style={styles.labelActions}>
          <Button
            title="Print Label"
            onPress={() => printLabel(labelData)}
            style={styles.printButton}
            size="small"
          />
          <Button
            title="Download PDF"
            onPress={() => Alert.alert('Download', 'PDF download coming soon!')}
            variant="outline"
            size="small"
          />
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <Card style={styles.generatorCard}>
        <Text style={styles.title}>Shipping Label Generator</Text>
        <Text style={styles.subtitle}>
          Generate and print shipping labels for your packages
        </Text>

        <View style={styles.packageSummary}>
          <Text style={styles.summaryLabel}>Package Summary:</Text>
          <Text style={styles.summaryText}>
            {packageData.packageDetails.description}
          </Text>
          <Text style={styles.summaryText}>
            {packageData.packageDetails.weight} lbs • {packageData.serviceType}
          </Text>
        </View>

        <Button
          title={isGenerating ? "Generating Label..." : "Generate Shipping Label"}
          onPress={generateLabel}
          loading={isGenerating}
          disabled={isGenerating}
          style={styles.generateButton}
        />
      </Card>

      {renderLabelPreview()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.sm,
  },
  generatorCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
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
    marginBottom: Spacing.md,
  },
  packageSummary: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.sm,
    borderRadius: 8,
    marginBottom: Spacing.md,
  },
  summaryLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  summaryText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  generateButton: {
    marginTop: Spacing.sm,
  },
  labelPreview: {
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  previewTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  labelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  serviceType: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  trackingNumber: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  addressSection: {
    marginBottom: Spacing.md,
  },
  addressBlock: {
    marginBottom: Spacing.md,
  },
  addressLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  addressName: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  addressText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
  },
  packageInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  packageText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  barcodeSection: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  barcodePlaceholder: {
    alignItems: 'center',
    padding: Spacing.sm,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 4,
  },
  barcodeText: {
    fontSize: Typography.fontSize.lg,
    fontFamily: 'monospace',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  barcodeValue: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
  },
  labelActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  printButton: {
    flex: 1,
  },
});

export default LabelGenerator;
