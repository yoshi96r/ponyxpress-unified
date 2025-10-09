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
  Send,
  Phone,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  Mic,
  Image,
  MapPin,
  Truck,
} from "lucide-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "driver" | "dispatcher" | "supervisor" | "maintenance";
  recipientId?: string;
  recipientName?: string;
  content: string;
  type: "text" | "alert" | "location" | "image" | "voice";
  priority: "low" | "normal" | "high" | "urgent";
  timestamp: string;
  read: boolean;
  acknowledged?: boolean;
}

interface Contact {
  id: string;
  name: string;
  role: "driver" | "dispatcher" | "supervisor" | "maintenance";
  status: "online" | "offline" | "busy";
  location?: string;
  lastSeen?: string;
}

export default function FleetCommunicationScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [showContactModal, setShowContactModal] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "messages" | "contacts" | "alerts"
  >("messages");
  const [unreadCount, setUnreadCount] = useState(0);

  const currentUserId = "driver-001";
  const currentUserName = "John Driver";

  useEffect(() => {
    loadCommunicationData();
  }, []);

  useEffect(() => {
    calculateUnreadCount();
  }, [messages]);

  const loadCommunicationData = async () => {
    try {
      const storedMessages = await AsyncStorage.getItem("fleet-messages");
      const storedContacts = await AsyncStorage.getItem("fleet-contacts");

      if (storedMessages) {
        setMessages(JSON.parse(storedMessages));
      } else {
        const sampleMessages: Message[] = [
          {
            id: "1",
            senderId: "dispatcher-001",
            senderName: "Sarah Dispatcher",
            senderRole: "dispatcher",
            recipientId: currentUserId,
            recipientName: currentUserName,
            content:
              "Route update: Additional stop added at 123 Oak Street. Please confirm receipt.",
            type: "alert",
            priority: "high",
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            read: false,
          },
          {
            id: "2",
            senderId: currentUserId,
            senderName: currentUserName,
            senderRole: "driver",
            recipientId: "dispatcher-001",
            recipientName: "Sarah Dispatcher",
            content: "Confirmed. ETA to new stop is 15 minutes.",
            type: "text",
            priority: "normal",
            timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
            read: true,
            acknowledged: true,
          },
          {
            id: "3",
            senderId: "maintenance-001",
            senderName: "Mike Maintenance",
            senderRole: "maintenance",
            recipientId: currentUserId,
            recipientName: currentUserName,
            content:
              "Vehicle inspection reminder: Your truck is due for maintenance check tomorrow.",
            type: "alert",
            priority: "normal",
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            read: false,
          },
          {
            id: "4",
            senderId: "supervisor-001",
            senderName: "Tom Supervisor",
            senderRole: "supervisor",
            content:
              "Great job on yesterday's delivery performance! Keep up the excellent work.",
            type: "text",
            priority: "low",
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            read: true,
          },
        ];
        setMessages(sampleMessages);
        await AsyncStorage.setItem(
          "fleet-messages",
          JSON.stringify(sampleMessages),
        );
      }

      if (storedContacts) {
        setContacts(JSON.parse(storedContacts));
      } else {
        const sampleContacts: Contact[] = [
          {
            id: "dispatcher-001",
            name: "Sarah Dispatcher",
            role: "dispatcher",
            status: "online",
            location: "Main Hub",
          },
          {
            id: "supervisor-001",
            name: "Tom Supervisor",
            role: "supervisor",
            status: "online",
            location: "Regional Office",
          },
          {
            id: "maintenance-001",
            name: "Mike Maintenance",
            role: "maintenance",
            status: "busy",
            location: "Service Center",
          },
          {
            id: "driver-002",
            name: "Jane Driver",
            role: "driver",
            status: "online",
            location: "Route 15",
            lastSeen: "5 min ago",
          },
          {
            id: "driver-003",
            name: "Bob Driver",
            role: "driver",
            status: "offline",
            location: "Route 22",
            lastSeen: "1 hour ago",
          },
        ];
        setContacts(sampleContacts);
        await AsyncStorage.setItem(
          "fleet-contacts",
          JSON.stringify(sampleContacts),
        );
      }
    } catch (error) {
      console.error("Error loading communication data:", error);
    }
  };

  const calculateUnreadCount = () => {
    const unread = messages.filter(
      (msg) => !msg.read && msg.recipientId === currentUserId,
    ).length;
    setUnreadCount(unread);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedContact) return;

    const message: Message = {
      id: Date.now().toString(),
      senderId: currentUserId,
      senderName: currentUserName,
      senderRole: "driver",
      recipientId: selectedContact.id,
      recipientName: selectedContact.name,
      content: newMessage.trim(),
      type: "text",
      priority: "normal",
      timestamp: new Date().toISOString(),
      read: false,
    };

    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);
    await AsyncStorage.setItem(
      "fleet-messages",
      JSON.stringify(updatedMessages),
    );
    setNewMessage("");
  };

  const markAsRead = async (messageId: string) => {
    const updatedMessages = messages.map((msg) =>
      msg.id === messageId ? { ...msg, read: true } : msg,
    );
    setMessages(updatedMessages);
    await AsyncStorage.setItem(
      "fleet-messages",
      JSON.stringify(updatedMessages),
    );
  };

  const acknowledgeMessage = async (messageId: string) => {
    const updatedMessages = messages.map((msg) =>
      msg.id === messageId ? { ...msg, acknowledged: true, read: true } : msg,
    );
    setMessages(updatedMessages);
    await AsyncStorage.setItem(
      "fleet-messages",
      JSON.stringify(updatedMessages),
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "#F44336";
      case "high":
        return "#FF5722";
      case "normal":
        return "#2196F3";
      case "low":
        return "#4CAF50";
      default:
        return "#666";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "#4CAF50";
      case "busy":
        return "#FF9800";
      case "offline":
        return "#666";
      default:
        return "#666";
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "dispatcher":
        return <Users size={20} color="#003F87" />;
      case "supervisor":
        return <Users size={20} color="#003F87" />;
      case "maintenance":
        return <Truck size={20} color="#003F87" />;
      case "driver":
        return <Truck size={20} color="#003F87" />;
      default:
        return <Users size={20} color="#003F87" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const renderMessage = (message: Message) => {
    const isOwnMessage = message.senderId === currentUserId;

    return (
      <TouchableOpacity
        key={message.id}
        style={[
          styles.messageCard,
          !message.read && !isOwnMessage && styles.unreadMessage,
        ]}
        onPress={() => !message.read && markAsRead(message.id)}
      >
        <View style={styles.messageHeader}>
          <View style={styles.messageInfo}>
            {getRoleIcon(message.senderRole)}
            <View style={styles.messageDetails}>
              <Text style={styles.senderName}>
                {isOwnMessage ? "You" : message.senderName}
                {message.recipientName && !isOwnMessage && (
                  <Text style={styles.recipientText}>
                    {" "}
                    → {message.recipientName}
                  </Text>
                )}
              </Text>
              <Text style={styles.messageTime}>
                {formatTimestamp(message.timestamp)}
              </Text>
            </View>
          </View>

          <View style={styles.messageBadges}>
            {message.type === "alert" && (
              <AlertTriangle
                size={16}
                color={getPriorityColor(message.priority)}
              />
            )}

            <View
              style={[
                styles.priorityBadge,
                { backgroundColor: getPriorityColor(message.priority) },
              ]}
            >
              <Text style={styles.priorityText}>
                {message.priority.toUpperCase()}
              </Text>
            </View>

            {!message.read && !isOwnMessage && (
              <View style={styles.unreadDot} />
            )}
          </View>
        </View>

        <Text style={styles.messageContent}>{message.content}</Text>

        {message.type === "alert" && !message.acknowledged && !isOwnMessage && (
          <TouchableOpacity
            style={styles.acknowledgeButton}
            onPress={() => acknowledgeMessage(message.id)}
          >
            <CheckCircle size={16} color="#4CAF50" />
            <Text style={styles.acknowledgeButtonText}>Acknowledge</Text>
          </TouchableOpacity>
        )}

        {message.acknowledged && (
          <View style={styles.acknowledgedBadge}>
            <CheckCircle size={14} color="#4CAF50" />
            <Text style={styles.acknowledgedText}>Acknowledged</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderContact = (contact: Contact) => (
    <TouchableOpacity
      key={contact.id}
      style={styles.contactCard}
      onPress={() => {
        setSelectedContact(contact);
        setShowContactModal(true);
      }}
    >
      <View style={styles.contactInfo}>
        {getRoleIcon(contact.role)}
        <View style={styles.contactDetails}>
          <Text style={styles.contactName}>{contact.name}</Text>
          <Text style={styles.contactRole}>
            {contact.role.charAt(0).toUpperCase() + contact.role.slice(1)}
          </Text>
          {contact.location && (
            <Text style={styles.contactLocation}>{contact.location}</Text>
          )}
        </View>
      </View>

      <View style={styles.contactStatus}>
        <View
          style={[
            styles.statusDot,
            { backgroundColor: getStatusColor(contact.status) },
          ]}
        />
        <Text style={styles.statusText}>{contact.status}</Text>
        {contact.lastSeen && contact.status === "offline" && (
          <Text style={styles.lastSeenText}>{contact.lastSeen}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const alertMessages = messages.filter((msg) => msg.type === "alert");

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "messages" && styles.activeTab]}
          onPress={() => setActiveTab("messages")}
        >
          <MessageSquare
            size={20}
            color={activeTab === "messages" ? "#003F87" : "#666"}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "messages" && styles.activeTabText,
            ]}
          >
            Messages
          </Text>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "contacts" && styles.activeTab]}
          onPress={() => setActiveTab("contacts")}
        >
          <Users
            size={20}
            color={activeTab === "contacts" ? "#003F87" : "#666"}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "contacts" && styles.activeTabText,
            ]}
          >
            Contacts
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "alerts" && styles.activeTab]}
          onPress={() => setActiveTab("alerts")}
        >
          <AlertTriangle
            size={20}
            color={activeTab === "alerts" ? "#003F87" : "#666"}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "alerts" && styles.activeTabText,
            ]}
          >
            Alerts
          </Text>
          {alertMessages.filter((msg) => !msg.read).length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {alertMessages.filter((msg) => !msg.read).length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {activeTab === "messages" && (
          <View style={styles.messagesContainer}>
            {messages.map(renderMessage)}
          </View>
        )}

        {activeTab === "contacts" && (
          <View style={styles.contactsContainer}>
            {contacts.map(renderContact)}
          </View>
        )}

        {activeTab === "alerts" && (
          <View style={styles.alertsContainer}>
            {alertMessages.map(renderMessage)}
          </View>
        )}
      </ScrollView>

      {/* Contact Modal */}
      <Modal
        visible={showContactModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedContact?.name}</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowContactModal(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>

          {selectedContact && (
            <View style={styles.modalContent}>
              <View style={styles.contactProfile}>
                {getRoleIcon(selectedContact.role)}
                <View style={styles.profileDetails}>
                  <Text style={styles.profileName}>{selectedContact.name}</Text>
                  <Text style={styles.profileRole}>{selectedContact.role}</Text>
                  <Text style={styles.profileLocation}>
                    {selectedContact.location}
                  </Text>
                </View>
                <View
                  style={[
                    styles.profileStatus,
                    { backgroundColor: getStatusColor(selectedContact.status) },
                  ]}
                >
                  <Text style={styles.profileStatusText}>
                    {selectedContact.status}
                  </Text>
                </View>
              </View>

              <View style={styles.messageInput}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Type your message..."
                  value={newMessage}
                  onChangeText={setNewMessage}
                  multiline
                />
                <TouchableOpacity
                  style={styles.sendButton}
                  onPress={sendMessage}
                  disabled={!newMessage.trim()}
                >
                  <Send
                    size={20}
                    color={newMessage.trim() ? "#003F87" : "#ccc"}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.quickActions}>
                <TouchableOpacity style={styles.quickActionButton}>
                  <Phone size={20} color="#003F87" />
                  <Text style={styles.quickActionText}>Call</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickActionButton}>
                  <MapPin size={20} color="#003F87" />
                  <Text style={styles.quickActionText}>Share Location</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickActionButton}>
                  <Mic size={20} color="#003F87" />
                  <Text style={styles.quickActionText}>Voice Message</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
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
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#003F87",
  },
  tabText: {
    fontSize: 14,
    color: "#666",
  },
  activeTabText: {
    color: "#003F87",
    fontWeight: "bold",
  },
  badge: {
    backgroundColor: "#F44336",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  content: {
    flex: 1,
  },
  messagesContainer: {
    padding: 16,
  },
  contactsContainer: {
    padding: 16,
  },
  alertsContainer: {
    padding: 16,
  },
  messageCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  unreadMessage: {
    borderLeftWidth: 4,
    borderLeftColor: "#003F87",
  },
  messageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  messageInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  messageDetails: {
    flex: 1,
  },
  senderName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  recipientText: {
    fontWeight: "normal",
    color: "#666",
  },
  messageTime: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  messageBadges: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#fff",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#003F87",
  },
  messageContent: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    marginBottom: 8,
  },
  acknowledgeButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#E8F5E8",
    borderRadius: 16,
    gap: 4,
  },
  acknowledgeButtonText: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "bold",
  },
  acknowledgedBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
  },
  acknowledgedText: {
    fontSize: 12,
    color: "#4CAF50",
  },
  contactCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  contactInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  contactDetails: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  contactRole: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  contactLocation: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  contactStatus: {
    alignItems: "flex-end",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 12,
    color: "#666",
  },
  lastSeenText: {
    fontSize: 10,
    color: "#999",
    marginTop: 2,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  closeButtonText: {
    fontSize: 16,
    color: "#003F87",
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  contactProfile: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  profileDetails: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  profileRole: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  profileLocation: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  profileStatus: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  profileStatusText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
  },
  messageInput: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    alignItems: "flex-end",
    gap: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    maxHeight: 100,
  },
  sendButton: {
    padding: 8,
  },
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  quickActionButton: {
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    minWidth: 80,
    gap: 8,
  },
  quickActionText: {
    fontSize: 12,
    color: "#003F87",
  },
});
