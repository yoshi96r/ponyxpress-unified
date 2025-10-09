import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  PanResponder,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  PenTool,
  RotateCcw,
  Check,
  X,
  Download,
  User,
} from "lucide-react-native";
import Svg, { Path } from "react-native-svg";

const { width, height } = Dimensions.get("window");
const SIGNATURE_HEIGHT = 300;
const SIGNATURE_WIDTH = width - 40;

type Point = {
  x: number;
  y: number;
};

type SignaturePath = {
  id: string;
  path: string;
  color: string;
  strokeWidth: number;
};

export default function DigitalSignatureScreen() {
  const [paths, setPaths] = useState<SignaturePath[]>([]);
  const [currentPath, setCurrentPath] = useState<string>("");
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [customerName, setCustomerName] = useState<string>("John Smith");
  const [packageId, setPackageId] = useState<string>("1Z999AA1234567890");
  const pathIdRef = useRef<number>(0);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,

    onPanResponderGrant: (evt) => {
      const { locationX, locationY } = evt.nativeEvent;
      const newPath = `M${locationX},${locationY}`;
      setCurrentPath(newPath);
      setIsDrawing(true);
    },

    onPanResponderMove: (evt) => {
      if (!isDrawing) return;

      const { locationX, locationY } = evt.nativeEvent;
      setCurrentPath((prev) => `${prev} L${locationX},${locationY}`);
    },

    onPanResponderRelease: () => {
      if (currentPath && isDrawing) {
        const newSignaturePath: SignaturePath = {
          id: `path_${pathIdRef.current++}`,
          path: currentPath,
          color: "#003F87",
          strokeWidth: 3,
        };

        setPaths((prev) => [...prev, newSignaturePath]);
        setCurrentPath("");
      }
      setIsDrawing(false);
    },
  });

  const clearSignature = () => {
    Alert.alert(
      "Clear Signature",
      "Are you sure you want to clear the signature?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            setPaths([]);
            setCurrentPath("");
            setIsDrawing(false);
          },
        },
      ],
    );
  };

  const saveSignature = () => {
    if (paths.length === 0) {
      Alert.alert("No Signature", "Please provide a signature before saving.");
      return;
    }

    Alert.alert("Save Signature", `Save signature for package ${packageId}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Save",
        onPress: () => {
          // In a real app, this would save the signature data
          Alert.alert(
            "Signature Saved",
            "Digital signature has been saved successfully.",
            [
              {
                text: "Continue",
                onPress: () => router.back(),
              },
            ],
          );
        },
      },
    ]);
  };

  const exportSignature = () => {
    if (paths.length === 0) {
      Alert.alert(
        "No Signature",
        "Please provide a signature before exporting.",
      );
      return;
    }

    Alert.alert("Export Signature", "Signature exported to device storage.", [
      { text: "OK" },
    ]);
  };

  const hasSignature = paths.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <PenTool size={32} color="#003F87" />
          </View>
          <Text style={styles.title}>Digital Signature</Text>
          <Text style={styles.subtitle}>
            Capture customer signature for delivery confirmation
          </Text>
        </View>

        {/* Package Information */}
        <View style={styles.packageInfo}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Package ID:</Text>
            <Text style={styles.infoValue}>{packageId}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Customer:</Text>
            <Text style={styles.infoValue}>{customerName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Date:</Text>
            <Text style={styles.infoValue}>
              {new Date().toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Time:</Text>
            <Text style={styles.infoValue}>
              {new Date().toLocaleTimeString()}
            </Text>
          </View>
        </View>

        {/* Signature Pad */}
        <View style={styles.signatureContainer}>
          <Text style={styles.signatureTitle}>Customer Signature</Text>

          <View style={styles.signaturePad} {...panResponder.panHandlers}>
            <Svg
              width={SIGNATURE_WIDTH}
              height={SIGNATURE_HEIGHT}
              style={styles.svg}
            >
              {/* Background grid */}
              <Path
                d={`M0,${SIGNATURE_HEIGHT / 2} L${SIGNATURE_WIDTH},${SIGNATURE_HEIGHT / 2}`}
                stroke="#e0e0e0"
                strokeWidth={1}
                strokeDasharray="5,5"
              />

              {/* Saved paths */}
              {paths.map((pathData) => (
                <Path
                  key={pathData.id}
                  d={pathData.path}
                  stroke={pathData.color}
                  strokeWidth={pathData.strokeWidth}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}

              {/* Current drawing path */}
              {currentPath && (
                <Path
                  d={currentPath}
                  stroke="#003F87"
                  strokeWidth={3}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </Svg>

            {!hasSignature && (
              <View style={styles.signaturePlaceholder}>
                <User size={48} color="#ccc" />
                <Text style={styles.placeholderText}>Sign here</Text>
              </View>
            )}
          </View>

          <Text style={styles.signatureNote}>
            Please sign above to confirm receipt of your package
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.clearButton]}
            onPress={clearSignature}
            disabled={!hasSignature}
          >
            <RotateCcw size={20} color={hasSignature ? "#F44336" : "#ccc"} />
            <Text
              style={[
                styles.actionButtonText,
                styles.clearButtonText,
                !hasSignature && styles.disabledButtonText,
              ]}
            >
              Clear
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.exportButton]}
            onPress={exportSignature}
            disabled={!hasSignature}
          >
            <Download size={20} color={hasSignature ? "#FF9800" : "#ccc"} />
            <Text
              style={[
                styles.actionButtonText,
                styles.exportButtonText,
                !hasSignature && styles.disabledButtonText,
              ]}
            >
              Export
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.saveButton,
              !hasSignature && styles.disabledButton,
            ]}
            onPress={saveSignature}
            disabled={!hasSignature}
          >
            <Check size={20} color={hasSignature ? "#fff" : "#ccc"} />
            <Text
              style={[
                styles.actionButtonText,
                styles.saveButtonText,
                !hasSignature && styles.disabledButtonText,
              ]}
            >
              Save & Continue
            </Text>
          </TouchableOpacity>
        </View>

        {/* Legal Notice */}
        <View style={styles.legalNotice}>
          <Text style={styles.legalText}>
            By signing above, you acknowledge receipt of the package(s) listed.
            This digital signature has the same legal effect as a handwritten
            signature.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  packageInfo: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "bold",
  },
  signatureContainer: {
    flex: 1,
    marginBottom: 20,
  },
  signatureTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
    textAlign: "center",
  },
  signaturePad: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e0e0e0",
    borderStyle: "dashed",
    marginBottom: 8,
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  svg: {
    backgroundColor: "transparent",
  },
  signaturePlaceholder: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },
  placeholderText: {
    fontSize: 16,
    color: "#ccc",
    marginTop: 8,
  },
  signatureNote: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    fontStyle: "italic",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 4,
    justifyContent: "center",
  },
  clearButton: {
    backgroundColor: "#FFEBEE",
    borderWidth: 1,
    borderColor: "#F44336",
  },
  exportButton: {
    backgroundColor: "#FFF3E0",
    borderWidth: 1,
    borderColor: "#FF9800",
  },
  saveButton: {
    backgroundColor: "#003F87",
  },
  disabledButton: {
    backgroundColor: "#e0e0e0",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "500",
    marginLeft: 6,
  },
  clearButtonText: {
    color: "#F44336",
  },
  exportButtonText: {
    color: "#FF9800",
  },
  saveButtonText: {
    color: "#fff",
  },
  disabledButtonText: {
    color: "#ccc",
  },
  legalNotice: {
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#003F87",
  },
  legalText: {
    fontSize: 12,
    color: "#666",
    lineHeight: 16,
  },
});
