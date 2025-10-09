import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  MessageCircle,
  Phone,
  Mail,
  Clock,
  MapPin,
  Package,
  Send,
  User,
  Bell,
  CheckCircle,
} from "lucide-react-native";

type Customer = {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  packages: Package[];
  preferences: CustomerPreferences;
  lastContact: Date;
  status: "available" | "unavailable" | "unknown";
};

type Package = {
  id: string;
  trackingNumber: string;
  type: "standard" | "priority" | "express";
  status: "pending" | "out_for_delivery" | "delivered";
  estimatedDelivery: string;
};

type CustomerPreferences = {
  preferredContactMethod: "sms" | "call" | "email";
  deliveryInstructions: string;
  availableHours: string;
  notifications: boolean;
};

type MessageTemplate = {
  id: string;
  title: string;
  content: string;
  category: "arrival" | "delay" | "attempt" | "delivered";
};

const MOCK_CUSTOMERS: Customer[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    address: "1247 Oak Street, Springfield, IL 62701",
    phone: "+1 (555) 123-4567",
    email: "sarah.johnson@email.com",
    packages: [
      {
        id: "p1",
        trackingNumber: "1Z999AA1234567890",
        type: "priority",
        status: "out_for_delivery",
        estimatedDelivery: "2:30 PM",
      },
    ],
    preferences: {
      preferredContactMethod: "sms",
      deliveryInstructions: "Leave at front door, ring doorbell",
      availableHours: "9 AM - 5 PM",
      notifications: true,
    },
    lastContact: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    status: "available",
  },
  {
    id: "2",
    name: "Michael Chen",
    address: "892 Pine Avenue, Springfield, IL 62702",
    phone: "+1 (555) 987-6543",
    email: "michael.chen@email.com",
    packages: [
      {
        id: "p2",
        trackingNumber: "1Z999BB9876543210",
        type: "express",
        status: "out_for_delivery",
        estimatedDelivery: "1:15 PM",
      },
    ],
    preferences: {
      preferredContactMethod: "call",
      deliveryInstructions: "Apartment 3B, buzz unit",
      availableHours: "12 PM - 6 PM",
      notifications: false,
    },
    lastContact: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    status: "unknown",
  },
];

const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: "1",
    title: "Arrival Notification",
    content:
      "Hi {name}, your USPS delivery is arriving in 10-15 minutes. Please be available to receive your package.",
    category: "arrival",
  },
  {
    id: "2",
    title: "Delivery Delay",
    content:
      "Hi {name}, your delivery has been delayed due to traffic. New estimated arrival: {time}. Sorry for the inconvenience.",
    category: "delay",
  },
  {
    id: "3",
    title: "Delivery Attempt",
    content:
      "Hi {name}, we attempted delivery but no one was available. Your package is secure and we will try again tomorrow.",
    category: "attempt",
  },
  {
    id: "4",
    title: "Delivery Confirmation",
    content:
      "Hi {name}, your package has been successfully delivered to {address}. Thank you for choosing USPS!",
    category: "delivered",
  },
];

export default function CustomerCommunicationScreen() {
  const [customers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [messageText, setMessageText] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] =
    useState<MessageTemplate | null>(null);

  const handleCall = (customer: Customer) => {
    Alert.alert(
      "Call Customer",
      `Call ${customer.name} at ${customer.phone}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Call",
          onPress: () => {
            Linking.openURL(`tel:${customer.phone}`);
          },
        },
      ],
    );
  };

  const handleSMS = (customer: Customer, message: string) => {
    if (!message.trim()) {
      Alert.alert("Error", "Please enter a message.");
      return;
    }

    Alert.alert(
      "Send SMS",
      `Send message to ${customer.name}?\n\n"${message}"`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send",
          onPress: () => {
            // In a real app, this would send the SMS
            Alert.alert("Success", "Message sent successfully!");
            setMessageText("");
            setSelectedTemplate(null);
          },
        },
      ],
    );
  };

  const handleEmail = (customer: Customer) => {
    const subject = "USPS Delivery Update";
    const body = messageText || "Your USPS delivery update...";
    const emailUrl = `mailto:${customer.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.openURL(emailUrl);
  };

  const applyTemplate = (template: MessageTemplate, customer: Customer) => {
    let message = template.content;
    message = message.replace("{name}", customer.name);
    message = message.replace("{address}", customer.address);
    message = message.replace("{time}", "2:45 PM"); // Mock time

    setMessageText(message);
    setSelectedTemplate(template);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "#4CAF50";
      case "unavailable":
        return "#F44336";
      default:
        return "#FF9800";
    }
  };

  const getPackageTypeColor = (type: string) => {
    switch (type) {
      case "express":
        return "#F44336";
      case "priority":
        return "#FF9800";
      default:
        return "#2196F3";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <MessageCircle size={32} color="#003F87" />
          </View>
          <Text style={styles.title}>Customer Communication</Text>
          <Text style={styles.subtitle}>
            Stay connected with your delivery customers
          </Text>
        </View>

        {/* Customer List */}
        <View style={styles.customersSection}>
          <Text style={styles.sectionTitle}>Today&apos;s Customers</Text>

          {customers.map((customer) => (
            <TouchableOpacity
              key={customer.id}
              style={[
                styles.customerCard,
                selectedCustomer?.id === customer.id &&
                  styles.customerCardSelected,
              ]}
              onPress={() => setSelectedCustomer(customer)}
            >
              <View style={styles.customerHeader}>
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{customer.name}</Text>
                  <View style={styles.customerMeta}>
                    <MapPin size={14} color="#666" />
                    <Text style={styles.customerAddress}>
                      {customer.address}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(customer.status) },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {customer.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.packageInfo}>
                {customer.packages.map((pkg) => (
                  <View key={pkg.id} style={styles.packageRow}>
                    <Package size={16} color={getPackageTypeColor(pkg.type)} />
                    <Text style={styles.trackingNumber}>
                      {pkg.trackingNumber}
                    </Text>
                    <Text
                      style={[
                        styles.packageType,
                        { color: getPackageTypeColor(pkg.type) },
                      ]}
                    >
                      {pkg.type.toUpperCase()}
                    </Text>
                    <Text style={styles.estimatedTime}>
                      ETA: {pkg.estimatedDelivery}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={styles.customerActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleCall(customer)}
                >
                  <Phone size={16} color="#003F87" />
                  <Text style={styles.actionButtonText}>Call</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => setSelectedCustomer(customer)}
                >
                  <MessageCircle size={16} color="#003F87" />
                  <Text style={styles.actionButtonText}>Message</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEmail(customer)}
                >
                  <Mail size={16} color="#003F87" />
                  <Text style={styles.actionButtonText}>Email</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Message Composer */}
        {selectedCustomer && (
          <View style={styles.messageSection}>
            <Text style={styles.sectionTitle}>
              Message {selectedCustomer.name}
            </Text>

            {/* Message Templates */}
            <View style={styles.templatesContainer}>
              <Text style={styles.templatesTitle}>Quick Templates:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {MESSAGE_TEMPLATES.map((template) => (
                  <TouchableOpacity
                    key={template.id}
                    style={[
                      styles.templateButton,
                      selectedTemplate?.id === template.id &&
                        styles.templateButtonSelected,
                    ]}
                    onPress={() => applyTemplate(template, selectedCustomer)}
                  >
                    <Text
                      style={[
                        styles.templateButtonText,
                        selectedTemplate?.id === template.id &&
                          styles.templateButtonTextSelected,
                      ]}
                    >
                      {template.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Message Input */}
            <View style={styles.messageComposer}>
              <TextInput
                style={styles.messageInput}
                value={messageText}
                onChangeText={setMessageText}
                placeholder="Type your message..."
                multiline
                numberOfLines={4}
                maxLength={160}
              />

              <View style={styles.messageActions}>
                <Text style={styles.characterCount}>
                  {messageText.length}/160
                </Text>

                <TouchableOpacity
                  style={[
                    styles.sendButton,
                    !messageText.trim() && styles.sendButtonDisabled,
                  ]}
                  onPress={() => handleSMS(selectedCustomer, messageText)}
                  disabled={!messageText.trim()}
                >
                  <Send
                    size={16}
                    color={messageText.trim() ? "#fff" : "#ccc"}
                  />
                  <Text
                    style={[
                      styles.sendButtonText,
                      !messageText.trim() && styles.sendButtonTextDisabled,
                    ]}
                  >
                    Send SMS
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Customer Preferences */}
            <View style={styles.preferencesCard}>
              <Text style={styles.preferencesTitle}>Customer Preferences</Text>

              <View style={styles.preferenceRow}>
                <Text style={styles.preferenceLabel}>Preferred Contact:</Text>
                <Text style={styles.preferenceValue}>
                  {selectedCustomer.preferences.preferredContactMethod.toUpperCase()}
                </Text>
              </View>

              <View style={styles.preferenceRow}>
                <Text style={styles.preferenceLabel}>Available Hours:</Text>
                <Text style={styles.preferenceValue}>
                  {selectedCustomer.preferences.availableHours}
                </Text>
              </View>

              <View style={styles.preferenceRow}>
                <Text style={styles.preferenceLabel}>
                  Delivery Instructions:
                </Text>
                <Text style={styles.preferenceValue}>
                  {selectedCustomer.preferences.deliveryInstructions}
                </Text>
              </View>

              <View style={styles.preferenceRow}>
                <Text style={styles.preferenceLabel}>Notifications:</Text>
                <View style={styles.notificationStatus}>
                  {selectedCustomer.preferences.notifications ? (
                    <CheckCircle size={16} color="#4CAF50" />
                  ) : (
                    <Bell size={16} color="#ccc" />
                  )}
                  <Text style={styles.preferenceValue}>
                    {selectedCustomer.preferences.notifications
                      ? "Enabled"
                      : "Disabled"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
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
  customersSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  customerCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  customerCardSelected: {
    borderWidth: 2,
    borderColor: "#003F87",
  },
  customerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  customerMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  customerAddress: {
    fontSize: 14,
    color: "#666",
    marginLeft: 4,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "bold",
  },
  packageInfo: {
    marginBottom: 12,
  },
  packageRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  trackingNumber: {
    fontSize: 12,
    color: "#333",
    marginLeft: 8,
    flex: 1,
    fontFamily: "monospace",
  },
  packageType: {
    fontSize: 10,
    fontWeight: "bold",
    marginRight: 8,
  },
  estimatedTime: {
    fontSize: 12,
    color: "#666",
  },
  customerActions: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F1FF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  actionButtonText: {
    fontSize: 12,
    color: "#003F87",
    marginLeft: 4,
    fontWeight: "500",
  },
  messageSection: {
    marginBottom: 20,
  },
  templatesContainer: {
    marginBottom: 16,
  },
  templatesTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 8,
  },
  templateButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  templateButtonSelected: {
    backgroundColor: "#003F87",
    borderColor: "#003F87",
  },
  templateButtonText: {
    fontSize: 12,
    color: "#666",
  },
  templateButtonTextSelected: {
    color: "#fff",
  },
  messageComposer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  messageInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  messageActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  characterCount: {
    fontSize: 12,
    color: "#666",
  },
  sendButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#003F87",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  sendButtonDisabled: {
    backgroundColor: "#e0e0e0",
  },
  sendButtonText: {
    color: "#fff",
    marginLeft: 6,
    fontWeight: "500",
  },
  sendButtonTextDisabled: {
    color: "#ccc",
  },
  preferencesCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  preferencesTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  preferenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  preferenceLabel: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  preferenceValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    flex: 1,
    textAlign: "right",
  },
  notificationStatus: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    justifyContent: "flex-end",
  },
});
