import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  MessageSquare,
  Phone,
  Mail,
  Send,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  Package,
  X,
} from "lucide-react-native";

interface Message {
  id: string;
  type: "sms" | "email" | "call" | "notification";
  recipient: string;
  subject?: string;
  content: string;
  timestamp: string;
  status: "sent" | "delivered" | "failed";
  packageId?: string;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  packages: string[];
}

export default function CustomerCommunicationScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [messageType, setMessageType] = useState<"sms" | "email" | "call">(
    "sms",
  );
  const [messageContent, setMessageContent] = useState("");
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [templates, setTemplates] = useState<string[]>([]);

  useEffect(() => {
    loadCommunicationData();
  }, []);

  const loadCommunicationData = () => {
    // Mock data
    const mockCustomers: Customer[] = [
      {
        id: "1",
        name: "John Smith",
        phone: "+1 (555) 123-4567",
        email: "john.smith@email.com",
        address: "123 Main St, Anytown, ST 12345",
        packages: ["1Z999AA1234567890", "1Z999BB1234567891"],
      },
      {
        id: "2",
        name: "Sarah Johnson",
        phone: "+1 (555) 987-6543",
        email: "sarah.j@email.com",
        address: "456 Oak Ave, Anytown, ST 12345",
        packages: ["1Z999CC1234567892"],
      },
    ];

    const mockMessages: Message[] = [
      {
        id: "1",
        type: "sms",
        recipient: "John Smith",
        content: "Your package will be delivered between 2-4 PM today.",
        timestamp: "2024-01-15 10:30",
        status: "delivered",
        packageId: "1Z999AA1234567890",
      },
      {
        id: "2",
        type: "email",
        recipient: "Sarah Johnson",
        subject: "Delivery Attempt Notice",
        content:
          "We attempted delivery but no one was home. Package is available for pickup.",
        timestamp: "2024-01-15 15:45",
        status: "sent",
        packageId: "1Z999CC1234567892",
      },
    ];

    const mockTemplates = [
      "Your package will be delivered between [TIME] today.",
      "We attempted delivery but no one was home. Please contact us to reschedule.",
      "Your package has been delivered and left at [LOCATION].",
      "Delivery requires signature. Please be available between [TIME].",
      "Package is out for delivery. Track at usps.com with tracking number [TRACKING].",
    ];

    setCustomers(mockCustomers);
    setMessages(mockMessages);
    setTemplates(mockTemplates);
  };

  const sendMessage = async () => {
    if (!selectedCustomer || !messageContent.trim()) {
      Alert.alert("Error", "Please select a customer and enter a message.");
      return;
    }

    const newMessage: Message = {
      id: Date.now().toString(),
      type: messageType,
      recipient: selectedCustomer.name,
      content: messageContent,
      timestamp: new Date().toLocaleString(),
      status: "sent",
      subject: messageType === "email" ? "USPS Delivery Update" : undefined,
    };

    setMessages((prev) => [newMessage, ...prev]);
    setMessageContent("");
    setShowComposeModal(false);

    Alert.alert(
      "Success",
      `${messageType.toUpperCase()} sent to ${selectedCustomer.name}`,
    );
  };

  const useTemplate = (template: string) => {
    setMessageContent(template);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "delivered":
        return CheckCircle;
      case "sent":
        return Send;
      case "failed":
        return AlertCircle;
      default:
        return Clock;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "#4CAF50";
      case "sent":
        return "#2196F3";
      case "failed":
        return "#F44336";
      default:
        return "#FF9800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "sms":
        return MessageSquare;
      case "email":
        return Mail;
      case "call":
        return Phone;
      default:
        return MessageSquare;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Customer Communication</Text>
        <TouchableOpacity
          style={styles.composeButton}
          onPress={() => setShowComposeModal(true)}
        >
          <Send size={20} color="#fff" />
          <Text style={styles.composeButtonText}>Compose</Text>
        </TouchableOpacity>
      </View>

      {/* Message History */}
      <ScrollView
        style={styles.messagesContainer}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Recent Communications</Text>

        {messages.map((message) => {
          const StatusIcon = getStatusIcon(message.status);
          const TypeIcon = getTypeIcon(message.type);

          return (
            <View key={message.id} style={styles.messageItem}>
              <View style={styles.messageHeader}>
                <View style={styles.messageInfo}>
                  <TypeIcon size={18} color="#666" />
                  <Text style={styles.recipient}>{message.recipient}</Text>
                </View>
                <View style={styles.messageStatus}>
                  <StatusIcon
                    size={16}
                    color={getStatusColor(message.status)}
                  />
                  <Text
                    style={[
                      styles.status,
                      { color: getStatusColor(message.status) },
                    ]}
                  >
                    {message.status}
                  </Text>
                </View>
              </View>

              {message.subject && (
                <Text style={styles.subject}>{message.subject}</Text>
              )}

              <Text style={styles.content}>{message.content}</Text>

              <View style={styles.messageFooter}>
                <Text style={styles.timestamp}>{message.timestamp}</Text>
                {message.packageId && (
                  <View style={styles.packageInfo}>
                    <Package size={12} color="#666" />
                    <Text style={styles.packageId}>{message.packageId}</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Compose Modal */}
      <Modal
        visible={showComposeModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Compose Message</Text>
            <TouchableOpacity onPress={() => setShowComposeModal(false)}>
              <X size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Message Type Selector */}
            <View style={styles.typeSelector}>
              {(["sms", "email", "call"] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeButton,
                    messageType === type && styles.typeButtonActive,
                  ]}
                  onPress={() => setMessageType(type)}
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      messageType === type && styles.typeButtonTextActive,
                    ]}
                  >
                    {type.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Customer Selector */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Select Customer</Text>
              {customers.map((customer) => (
                <TouchableOpacity
                  key={customer.id}
                  style={[
                    styles.customerItem,
                    selectedCustomer?.id === customer.id &&
                      styles.customerItemSelected,
                  ]}
                  onPress={() => setSelectedCustomer(customer)}
                >
                  <View style={styles.customerInfo}>
                    <User size={16} color="#666" />
                    <View style={styles.customerDetails}>
                      <Text style={styles.customerName}>{customer.name}</Text>
                      <Text style={styles.customerContact}>
                        {messageType === "email"
                          ? customer.email
                          : customer.phone}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.packageCount}>
                    <Package size={14} color="#666" />
                    <Text style={styles.packageCountText}>
                      {customer.packages.length}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Templates */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Quick Templates</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {templates.map((template, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.templateButton}
                    onPress={() => {
                      setMessageContent(template);
                    }}
                  >
                    <Text style={styles.templateText}>
                      {template.substring(0, 30)}...
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Message Content */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Message</Text>
              <TextInput
                style={styles.messageInput}
                placeholder={`Enter your ${messageType} message...`}
                value={messageContent}
                onChangeText={setMessageContent}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <Text style={styles.characterCount}>
                {messageContent.length}/160
              </Text>
            </View>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!selectedCustomer || !messageContent.trim()) &&
                  styles.sendButtonDisabled,
              ]}
              onPress={sendMessage}
              disabled={!selectedCustomer || !messageContent.trim()}
            >
              <Send size={20} color="#fff" />
              <Text style={styles.sendButtonText}>
                Send {messageType.toUpperCase()}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#003F87",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  composeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4CAF50",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  composeButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginVertical: 20,
  },
  messageItem: {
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
  messageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  messageInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  recipient: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  messageStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  status: {
    fontSize: 12,
    fontWeight: "500",
    textTransform: "uppercase",
  },
  subject: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 4,
  },
  content: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    marginBottom: 12,
  },
  messageFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timestamp: {
    fontSize: 12,
    color: "#999",
  },
  packageInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  packageId: {
    fontSize: 12,
    color: "#666",
    fontFamily: "monospace",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  typeSelector: {
    flexDirection: "row",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 4,
    marginVertical: 20,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 6,
  },
  typeButtonActive: {
    backgroundColor: "#003F87",
  },
  typeButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  typeButtonTextActive: {
    color: "#fff",
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  customerItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  customerItemSelected: {
    backgroundColor: "#E3F2FD",
    borderWidth: 2,
    borderColor: "#003F87",
  },
  customerInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  customerDetails: {
    flex: 1,
  },
  customerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  customerContact: {
    fontSize: 12,
    color: "#666",
  },
  packageCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  packageCountText: {
    fontSize: 12,
    color: "#666",
  },
  templateButton: {
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  templateText: {
    fontSize: 12,
    color: "#003F87",
  },
  messageInput: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
  },
  characterCount: {
    fontSize: 12,
    color: "#999",
    textAlign: "right",
    marginTop: 4,
  },
  modalActions: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  sendButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4CAF50",
    paddingVertical: 16,
    borderRadius: 8,
    gap: 8,
  },
  sendButtonDisabled: {
    backgroundColor: "#ccc",
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
