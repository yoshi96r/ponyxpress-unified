import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import {
  MessageCircle,
  Send,
  Phone,
  Users,
  Bell,
  Search,
  Plus,
  Clock,
  CheckCircle2,
} from "lucide-react-native";
import { useStorage } from "@/providers/StorageProvider";

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  content: string;
  timestamp: Date;
  read: boolean;
  type: "text" | "alert" | "system";
  priority: "low" | "normal" | "high" | "urgent";
}

interface Contact {
  id: string;
  name: string;
  role: "driver" | "supervisor" | "dispatcher" | "admin";
  status: "online" | "offline" | "busy";
  lastSeen?: Date;
  avatar?: string;
}

interface ChatRoom {
  id: string;
  name: string;
  type: "direct" | "group" | "broadcast";
  participants: string[];
  lastMessage?: Message;
  unreadCount: number;
}

export default function DriverCommunicationScreen() {
  const { getItem, setItem } = useStorage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatRoom | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [showChatModal, setShowChatModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"chats" | "contacts" | "alerts">(
    "chats",
  );

  useEffect(() => {
    loadCommunicationData();
  }, []);

  const loadCommunicationData = async () => {
    try {
      // Load messages
      const messagesData = await getItem("driver_messages");
      if (messagesData) {
        const parsedMessages = JSON.parse(messagesData);
        parsedMessages.forEach((msg: any) => {
          msg.timestamp = new Date(msg.timestamp);
        });
        setMessages(parsedMessages);
      } else {
        const mockMessages = generateMockMessages();
        setMessages(mockMessages);
        await setItem("driver_messages", JSON.stringify(mockMessages));
      }

      // Load contacts
      const contactsData = await getItem("driver_contacts");
      if (contactsData) {
        setContacts(JSON.parse(contactsData));
      } else {
        const mockContacts = generateMockContacts();
        setContacts(mockContacts);
        await setItem("driver_contacts", JSON.stringify(mockContacts));
      }

      // Load chat rooms
      const chatRoomsData = await getItem("chat_rooms");
      if (chatRoomsData) {
        setChatRooms(JSON.parse(chatRoomsData));
      } else {
        const mockRooms = generateMockChatRooms();
        setChatRooms(mockRooms);
        await setItem("chat_rooms", JSON.stringify(mockRooms));
      }
    } catch (error) {
      console.error("Failed to load communication data:", error);
    }
  };

  const generateMockMessages = (): Message[] => [
    {
      id: "1",
      senderId: "supervisor1",
      senderName: "Sarah Johnson",
      recipientId: "driver1",
      recipientName: "Current Driver",
      content:
        "Please prioritize the downtown deliveries today due to traffic construction.",
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      read: false,
      type: "alert",
      priority: "high",
    },
    {
      id: "2",
      senderId: "dispatcher1",
      senderName: "Mike Chen",
      recipientId: "driver1",
      recipientName: "Current Driver",
      content:
        "Route update: Package #1Z999AA1234567890 has been rescheduled for tomorrow.",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      read: true,
      type: "system",
      priority: "normal",
    },
    {
      id: "3",
      senderId: "driver2",
      senderName: "Tom Wilson",
      recipientId: "driver1",
      recipientName: "Current Driver",
      content:
        "Hey, heads up about the Oak Street area - there is a water main break causing delays.",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      read: true,
      type: "text",
      priority: "normal",
    },
  ];

  const generateMockContacts = (): Contact[] => [
    {
      id: "supervisor1",
      name: "Sarah Johnson",
      role: "supervisor",
      status: "online",
    },
    {
      id: "dispatcher1",
      name: "Mike Chen",
      role: "dispatcher",
      status: "online",
    },
    {
      id: "driver2",
      name: "Tom Wilson",
      role: "driver",
      status: "busy",
    },
    {
      id: "driver3",
      name: "Lisa Garcia",
      role: "driver",
      status: "offline",
      lastSeen: new Date(Date.now() - 30 * 60 * 1000),
    },
  ];

  const generateMockChatRooms = (): ChatRoom[] => [
    {
      id: "room1",
      name: "Downtown Team",
      type: "group",
      participants: ["driver1", "driver2", "driver3", "supervisor1"],
      unreadCount: 2,
    },
    {
      id: "room2",
      name: "Sarah Johnson",
      type: "direct",
      participants: ["driver1", "supervisor1"],
      unreadCount: 1,
    },
    {
      id: "room3",
      name: "Daily Announcements",
      type: "broadcast",
      participants: ["admin1", "driver1", "driver2", "driver3"],
      unreadCount: 0,
    },
  ];

  const sendMessage = async (
    content: string,
    recipientId: string,
    priority: Message["priority"] = "normal",
  ) => {
    const newMsg: Message = {
      id: Date.now().toString(),
      senderId: "driver1",
      senderName: "Current Driver",
      recipientId,
      recipientName:
        contacts.find((c) => c.id === recipientId)?.name || "Unknown",
      content,
      timestamp: new Date(),
      read: false,
      type: "text",
      priority,
    };

    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    await setItem("driver_messages", JSON.stringify(updatedMessages));
    setNewMessage("");
    console.log("✅ Message sent");
  };

  const markAsRead = async (messageId: string) => {
    const updatedMessages = messages.map((msg) =>
      msg.id === messageId ? { ...msg, read: true } : msg,
    );
    setMessages(updatedMessages);
    await setItem("driver_messages", JSON.stringify(updatedMessages));
  };

  const getPriorityColor = (priority: Message["priority"]) => {
    switch (priority) {
      case "urgent":
        return "#DC3545";
      case "high":
        return "#FD7E14";
      case "normal":
        return "#6C757D";
      case "low":
        return "#28A745";
      default:
        return "#6C757D";
    }
  };

  const getStatusColor = (status: Contact["status"]) => {
    switch (status) {
      case "online":
        return "#28A745";
      case "busy":
        return "#FFC107";
      case "offline":
        return "#6C757D";
      default:
        return "#6C757D";
    }
  };

  const formatTime = (date: Date) => {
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

  const renderMessage = (message: Message) => (
    <TouchableOpacity
      key={message.id}
      style={[styles.messageItem, !message.read && styles.unreadMessage]}
      onPress={() => markAsRead(message.id)}
    >
      <View style={styles.messageHeader}>
        <View style={styles.senderInfo}>
          <Text style={styles.senderName}>{message.senderName}</Text>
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
        </View>
        <View style={styles.messageTime}>
          <Text style={styles.timeText}>{formatTime(message.timestamp)}</Text>
          {!message.read && <View style={styles.unreadDot} />}
        </View>
      </View>

      <Text style={styles.messageContent} numberOfLines={2}>
        {message.content}
      </Text>

      <View style={styles.messageFooter}>
        <Text style={styles.messageType}>{message.type.toUpperCase()}</Text>
        {message.read && <CheckCircle2 size={14} color="#28A745" />}
      </View>
    </TouchableOpacity>
  );

  const renderContact = (contact: Contact) => (
    <TouchableOpacity
      key={contact.id}
      style={styles.contactItem}
      onPress={() => {
        // Open direct chat with contact
        console.log("Opening chat with:", contact.name);
      }}
    >
      <View style={styles.contactInfo}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {contact.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </Text>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: getStatusColor(contact.status) },
            ]}
          />
        </View>

        <View style={styles.contactDetails}>
          <Text style={styles.contactName}>{contact.name}</Text>
          <Text style={styles.contactRole}>{contact.role.toUpperCase()}</Text>
          {contact.status === "offline" && contact.lastSeen && (
            <Text style={styles.lastSeen}>
              Last seen {formatTime(contact.lastSeen)}
            </Text>
          )}
        </View>
      </View>

      <TouchableOpacity style={styles.callButton}>
        <Phone size={20} color="#003F87" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderChatRoom = (room: ChatRoom) => (
    <TouchableOpacity
      key={room.id}
      style={styles.chatRoomItem}
      onPress={() => {
        setSelectedChat(room);
        setShowChatModal(true);
      }}
    >
      <View style={styles.roomInfo}>
        <View style={styles.roomIcon}>
          {room.type === "group" ? (
            <Users size={20} color="#003F87" />
          ) : room.type === "broadcast" ? (
            <Bell size={20} color="#003F87" />
          ) : (
            <MessageCircle size={20} color="#003F87" />
          )}
        </View>

        <View style={styles.roomDetails}>
          <Text style={styles.roomName}>{room.name}</Text>
          <Text style={styles.roomType}>{room.type.toUpperCase()}</Text>
          <Text style={styles.participantCount}>
            {room.participants.length} participants
          </Text>
        </View>
      </View>

      {room.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadCount}>{room.unreadCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const filteredMessages = messages.filter(
    (msg) =>
      msg.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.content.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredContacts = contacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.role.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredChatRooms = chatRooms.filter((room) =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <View style={styles.container}>
      {/* Header with Search */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search messages, contacts..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <TouchableOpacity style={styles.newChatButton}>
          <Plus size={20} color="#003F87" />
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {(["chats", "contacts", "alerts"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
            {tab === "alerts" &&
              messages.filter((m) => !m.read && m.type === "alert").length >
                0 && (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>
                    {
                      messages.filter((m) => !m.read && m.type === "alert")
                        .length
                    }
                  </Text>
                </View>
              )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {activeTab === "chats" && (
          <View>
            <Text style={styles.sectionTitle}>Chat Rooms</Text>
            {filteredChatRooms.map(renderChatRoom)}
          </View>
        )}

        {activeTab === "contacts" && (
          <View>
            <Text style={styles.sectionTitle}>Team Contacts</Text>
            {filteredContacts.map(renderContact)}
          </View>
        )}

        {activeTab === "alerts" && (
          <View>
            <Text style={styles.sectionTitle}>Recent Messages</Text>
            {filteredMessages.map(renderMessage)}
          </View>
        )}
      </ScrollView>

      {/* Chat Modal */}
      <Modal
        visible={showChatModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.chatModal}>
          <View style={styles.chatHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setShowChatModal(false)}
            >
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>

            <Text style={styles.chatTitle}>{selectedChat?.name || "Chat"}</Text>

            <TouchableOpacity style={styles.callButton}>
              <Phone size={20} color="#003F87" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.chatMessages}>
            {/* Chat messages would go here */}
            <View style={styles.chatPlaceholder}>
              <MessageCircle size={48} color="#ccc" />
              <Text style={styles.chatPlaceholderText}>
                Start a conversation with your team
              </Text>
            </View>
          </ScrollView>

          <View style={styles.messageInput}>
            <TextInput
              style={styles.messageTextInput}
              placeholder="Type a message..."
              value={newMessage}
              onChangeText={setNewMessage}
              multiline
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={() => {
                if (newMessage.trim() && selectedChat) {
                  sendMessage(newMessage, selectedChat.participants[0]);
                }
              }}
            >
              <Send size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickAction}>
          <Bell size={20} color="#003F87" />
          <Text style={styles.quickActionText}>Emergency</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickAction}>
          <Clock size={20} color="#003F87" />
          <Text style={styles.quickActionText}>Status Update</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickAction}>
          <MessageCircle size={20} color="#003F87" />
          <Text style={styles.quickActionText}>Quick Message</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  newChatButton: {
    padding: 8,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#003F87",
  },
  tabText: {
    fontSize: 16,
    color: "#666",
  },
  activeTabText: {
    color: "#003F87",
    fontWeight: "600",
  },
  tabBadge: {
    backgroundColor: "#DC3545",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  tabBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
    padding: 16,
    paddingBottom: 8,
  },
  messageItem: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  unreadMessage: {
    borderLeftWidth: 4,
    borderLeftColor: "#003F87",
  },
  messageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  senderInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  senderName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginRight: 8,
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#fff",
  },
  messageTime: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeText: {
    fontSize: 12,
    color: "#666",
    marginRight: 8,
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
    marginBottom: 8,
    lineHeight: 20,
  },
  messageFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  messageType: {
    fontSize: 10,
    color: "#666",
    fontWeight: "600",
  },
  contactItem: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  contactInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
    marginRight: 12,
  },
  avatarText: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#003F87",
    color: "#fff",
    textAlign: "center",
    lineHeight: 40,
    fontSize: 16,
    fontWeight: "bold",
  },
  statusDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#fff",
  },
  contactDetails: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  contactRole: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  lastSeen: {
    fontSize: 12,
    color: "#999",
  },
  callButton: {
    padding: 8,
  },
  chatRoomItem: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  roomInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  roomIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f8f9fa",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  roomDetails: {
    flex: 1,
  },
  roomName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  roomType: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
  },
  participantCount: {
    fontSize: 12,
    color: "#999",
  },
  unreadBadge: {
    backgroundColor: "#DC3545",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  unreadCount: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  chatModal: {
    flex: 1,
    backgroundColor: "#fff",
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: "#003F87",
  },
  chatTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#003F87",
  },
  chatMessages: {
    flex: 1,
    padding: 16,
  },
  chatPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  chatPlaceholderText: {
    fontSize: 16,
    color: "#999",
    marginTop: 16,
    textAlign: "center",
  },
  messageInput: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  messageTextInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: "#003F87",
    borderRadius: 20,
    padding: 10,
  },
  quickActions: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingVertical: 8,
  },
  quickAction: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
  },
  quickActionText: {
    fontSize: 12,
    color: "#003F87",
    marginTop: 4,
  },
});
