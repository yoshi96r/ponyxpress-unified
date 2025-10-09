import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { Button, Card } from './index';

const { width: screenWidth } = Dimensions.get('window');

const SignatureCapture = ({ 
  onSignatureCapture,
  onCancel,
  recipientName = '',
  deliveryId = '',
  style 
}) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [signatureData, setSignatureData] = useState([]);
  const canvasRef = useRef(null);
  const contextRef = useRef(null);

  const canvasWidth = screenWidth - (Spacing.lg * 2);
  const canvasHeight = 200;

  useEffect(() => {
    initializeCanvas();
  }, []);

  const initializeCanvas = () => {
    // In a real React Native app, you would use react-native-signature-canvas
    // or react-native-svg for signature capture
    
    // For web demo, we'll simulate canvas initialization
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      canvas.style.border = `1px solid ${Colors.border}`;
      canvas.style.borderRadius = '8px';
      canvas.style.backgroundColor = Colors.background;
      
      const context = canvas.getContext('2d');
      context.strokeStyle = Colors.textPrimary;
      context.lineWidth = 2;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      
      canvasRef.current = canvas;
      contextRef.current = context;
    }
  };

  const startDrawing = (event) => {
    setIsDrawing(true);
    const { offsetX, offsetY } = event.nativeEvent || event;
    
    if (contextRef.current) {
      contextRef.current.beginPath();
      contextRef.current.moveTo(offsetX, offsetY);
    }
    
    setSignatureData(prev => [...prev, { x: offsetX, y: offsetY, type: 'start' }]);
  };

  const draw = (event) => {
    if (!isDrawing) return;
    
    const { offsetX, offsetY } = event.nativeEvent || event;
    
    if (contextRef.current) {
      contextRef.current.lineTo(offsetX, offsetY);
      contextRef.current.stroke();
    }
    
    setSignatureData(prev => [...prev, { x: offsetX, y: offsetY, type: 'draw' }]);
    setHasSignature(true);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    
    setIsDrawing(false);
    
    if (contextRef.current) {
      contextRef.current.closePath();
    }
    
    setSignatureData(prev => [...prev, { type: 'end' }]);
  };

  const clearSignature = () => {
    if (contextRef.current && canvasRef.current) {
      contextRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    
    setSignatureData([]);
    setHasSignature(false);
  };

  const saveSignature = async () => {
    if (!hasSignature) {
      Alert.alert('No Signature', 'Please provide a signature before saving.');
      return;
    }

    try {
      // In a real app, you would convert canvas to base64 or save as image
      const signatureImageData = canvasRef.current?.toDataURL('image/png');
      
      const signatureInfo = {
        imageData: signatureImageData,
        signatureData: signatureData,
        recipientName: recipientName.trim(),
        deliveryId,
        timestamp: new Date().toISOString(),
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: 'web',
        },
      };

      onSignatureCapture && onSignatureCapture(signatureInfo);
    } catch (error) {
      console.error('Save signature error:', error);
      Alert.alert('Error', 'Failed to save signature. Please try again.');
    }
  };

  const SignatureCanvas = () => {
    return (
      <View style={styles.canvasContainer}>
        {/* In a real React Native app, you would use:
            <SignatureCanvas
              ref={canvasRef}
              onOK={handleSignature}
              onEmpty={() => setHasSignature(false)}
              onClear={() => setHasSignature(false)}
              autoClear={false}
              descriptionText=""
              clearText="Clear"
              confirmText="Save"
              webStyle={`
                .m-signature-pad {
                  box-shadow: none;
                  border: 1px solid ${Colors.border};
                  border-radius: 8px;
                }
                .m-signature-pad--body {
                  border: none;
                }
                .m-signature-pad--footer {
                  display: none;
                }
              `}
            />
        */}
        
        {/* Mock signature area for demo */}
        <View style={styles.mockCanvas}>
          <Text style={styles.mockCanvasText}>
            ✍️ Signature Area
            {'\n'}
            (Touch and drag to sign)
          </Text>
          {hasSignature && (
            <View style={styles.mockSignature}>
              <Text style={styles.mockSignatureText}>Sample Signature</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Delivery Confirmation</Text>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onCancel}
        >
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Delivery Info */}
      <Card style={styles.deliveryInfo}>
        <Text style={styles.deliveryTitle}>Package Delivered</Text>
        {deliveryId && (
          <Text style={styles.deliveryId}>
            Delivery ID: {deliveryId}
          </Text>
        )}
        <Text style={styles.deliveryTime}>
          {new Date().toLocaleString()}
        </Text>
      </Card>

      {/* Recipient Info */}
      <View style={styles.recipientSection}>
        <Text style={styles.sectionTitle}>Recipient Information</Text>
        <Text style={styles.recipientName}>
          {recipientName || 'Recipient Name'}
        </Text>
        <Text style={styles.recipientNote}>
          By signing below, you confirm receipt of the package(s) in good condition.
        </Text>
      </View>

      {/* Signature Area */}
      <View style={styles.signatureSection}>
        <Text style={styles.sectionTitle}>Signature Required</Text>
        <SignatureCanvas />
        
        {/* Signature Controls */}
        <View style={styles.signatureControls}>
          <TouchableOpacity
            style={styles.clearButton}
            onPress={clearSignature}
            disabled={!hasSignature}
          >
            <Text style={[
              styles.clearButtonText,
              !hasSignature && styles.clearButtonTextDisabled
            ]}>
              Clear
            </Text>
          </TouchableOpacity>
          
          {/* Demo buttons for testing */}
          <TouchableOpacity
            style={styles.demoSignButton}
            onPress={() => setHasSignature(true)}
          >
            <Text style={styles.demoSignButtonText}>Add Demo Signature</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Legal Notice */}
      <View style={styles.legalNotice}>
        <Text style={styles.legalText}>
          • Your signature confirms receipt of the package
          • This signature will be stored securely for delivery records
          • You have the right to inspect the package before signing
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Button
          title="Confirm Delivery"
          onPress={saveSignature}
          disabled={!hasSignature}
          style={[
            styles.confirmButton,
            !hasSignature && styles.confirmButtonDisabled
          ]}
        />
        
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={onCancel}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  deliveryInfo: {
    margin: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.success + '10',
    borderLeftWidth: 4,
    borderLeftColor: Colors.success,
  },
  deliveryTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.success,
    marginBottom: Spacing.sm,
  },
  deliveryId: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  deliveryTime: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  recipientSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  recipientName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  recipientNote: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
  },
  signatureSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  canvasContainer: {
    marginBottom: Spacing.md,
  },
  mockCanvas: {
    width: '100%',
    height: 200,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mockCanvasText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  mockSignature: {
    position: 'absolute',
    bottom: 20,
    right: 20,
  },
  mockSignatureText: {
    fontSize: Typography.fontSize.lg,
    fontStyle: 'italic',
    color: Colors.primary,
    transform: [{ rotate: '-5deg' }],
  },
  signatureControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 6,
    backgroundColor: Colors.backgroundSecondary,
  },
  clearButtonText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textPrimary,
  },
  clearButtonTextDisabled: {
    color: Colors.textTertiary,
  },
  demoSignButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 6,
    backgroundColor: Colors.primary + '20',
  },
  demoSignButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary,
  },
  legalNotice: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  legalText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textTertiary,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.xs,
  },
  actions: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  confirmButton: {
    marginBottom: Spacing.md,
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  cancelButton: {
    alignItems: 'center',
    padding: Spacing.md,
  },
  cancelButtonText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
  },
});

export default SignatureCapture;
