import React, { useState } from "react";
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
import {
  HelpCircle,
  Phone,
  Mail,
  MessageCircle,
  Book,
  Video,
  ChevronRight,
  ChevronDown,
  Send,
  ExternalLink,
} from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface SupportContact {
  type: "phone" | "email" | "chat";
  label: string;
  value: string;
  available: string;
  icon: React.ReactNode;
}

export default function HelpSupportScreen() {
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [supportMessage, setSupportMessage] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("general");
  const [showContactForm, setShowContactForm] = useState(false);

  const faqData: FAQItem[] = [
    {
      id: "1",
      question: "How do I scan a package?",
      answer:
        'Tap the "Scan Package" button on the dashboard or map screen. Point your camera at the barcode and wait for the beep. The package information will appear automatically.',
      category: "scanning",
    },
    {
      id: "2",
      question: "What if a customer is not home?",
      answer:
        'Follow USPS delivery protocols: 1) Leave a delivery notice, 2) Mark the package as "Customer Not Available" in the app, 3) Return the package to the vehicle for redelivery or hold at post office.',
      category: "delivery",
    },
    {
      id: "3",
      question: "How do I capture a signature?",
      answer:
        'For packages requiring signatures, tap "Capture Signature" after scanning. Have the customer sign on the screen with their finger. The signature will be saved automatically.',
      category: "signatures",
    },
    {
      id: "4",
      question: "What if the app works offline?",
      answer:
        "The app stores data locally when offline. All scans, signatures, and photos are saved and will sync automatically when you regain internet connection.",
      category: "technical",
    },
    {
      id: "5",
      question: "How do I report a damaged package?",
      answer:
        'When scanning a damaged package, select "Package Damaged" from the status options. Take photos of the damage and add notes describing the condition.',
      category: "delivery",
    },
    {
      id: "6",
      question: "Can I change the delivery order?",
      answer:
        'The route is optimized automatically, but you can skip to the next stop if needed. Use the "Skip to Next" button on the map screen, but this should only be done when necessary.',
      category: "routing",
    },
    {
      id: "7",
      question: "How do I end my delivery day?",
      answer:
        'Go to the dashboard and tap "End of Day". Complete the end-of-day report with any vehicle issues, route notes, and feedback. This will sync all your data and log you out.',
      category: "general",
    },
    {
      id: "8",
      question: "What if I can't find an address?",
      answer:
        'Use the navigation feature to get directions. If the address doesn\'t exist, mark it as "Address Not Found" and contact your supervisor. Take a photo of the area for documentation.',
      category: "delivery",
    },
  ];

  const supportContacts: SupportContact[] = [
    {
      type: "phone",
      label: "Emergency Support",
      value: "1-800-ASK-USPS",
      available: "24/7",
      icon: <Phone size={20} color="#003F87" />,
    },
    {
      type: "phone",
      label: "Technical Support",
      value: "1-800-TECH-HELP",
      available: "Mon-Fri 6AM-10PM EST",
      icon: <Phone size={20} color="#4CAF50" />,
    },
    {
      type: "email",
      label: "Driver Support",
      value: "driver-support@usps.gov",
      available: "Response within 4 hours",
      icon: <Mail size={20} color="#FF9800" />,
    },
    {
      type: "chat",
      label: "Live Chat",
      value: "Available in app",
      available: "Mon-Fri 7AM-7PM EST",
      icon: <MessageCircle size={20} color="#9C27B0" />,
    },
  ];

  const categories = [
    { id: "general", label: "General" },
    { id: "scanning", label: "Scanning" },
    { id: "delivery", label: "Delivery" },
    { id: "signatures", label: "Signatures" },
    { id: "routing", label: "Routing" },
    { id: "technical", label: "Technical" },
  ];

  const filteredFAQs =
    selectedCategory === "general"
      ? faqData
      : faqData.filter((faq) => faq.category === selectedCategory);

  const toggleFAQ = (faqId: string) => {
    setExpandedFAQ(expandedFAQ === faqId ? null : faqId);
  };

  const handleContactPress = async (contact: SupportContact) => {
    switch (contact.type) {
      case "phone":
        const phoneUrl = `tel:${contact.value.replace(/[^0-9]/g, "")}`;
        await Linking.openURL(phoneUrl);
        break;
      case "email":
        const emailUrl = `mailto:${contact.value}?subject=USPS Driver App Support`;
        await Linking.openURL(emailUrl);
        break;
      case "chat":
        Alert.alert(
          "Live Chat",
          "Live chat feature will be available in the next update.",
        );
        break;
    }
  };

  const submitSupportRequest = () => {
    if (!supportMessage.trim()) {
      Alert.alert(
        "Message Required",
        "Please enter your message before submitting.",
      );
      return;
    }

    Alert.alert(
      "Support Request Sent",
      "Your support request has been submitted. You will receive a response within 4 hours.",
      [
        {
          text: "OK",
          onPress: () => {
            setSupportMessage("");
            setShowContactForm(false);
          },
        },
      ],
    );
  };

  const openTrainingVideo = () => {
    Alert.alert(
      "Training Videos",
      "Training videos will open in your default browser.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Open",
          onPress: () =>
            Linking.openURL("https://usps.gov/training/driver-app"),
        },
      ],
    );
  };

  const openUserManual = () => {
    Alert.alert(
      "User Manual",
      "The user manual will open in your default browser.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Open",
          onPress: () => Linking.openURL("https://usps.gov/manual/driver-app"),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Help & Support</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Quick Actions */}
        <View style={styles.quickActionsCard}>
          <Text style={styles.cardTitle}>Quick Help</Text>

          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={openTrainingVideo}
            >
              <Video size={24} color="#003F87" />
              <Text style={styles.quickActionText}>Training Videos</Text>
              <ExternalLink size={16} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={openUserManual}
            >
              <Book size={24} color="#003F87" />
              <Text style={styles.quickActionText}>User Manual</Text>
              <ExternalLink size={16} color="#666" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Contact Support */}
        <View style={styles.contactCard}>
          <Text style={styles.cardTitle}>Contact Support</Text>

          {supportContacts.map((contact, index) => (
            <TouchableOpacity
              key={index}
              style={styles.contactItem}
              onPress={() => handleContactPress(contact)}
            >
              <View style={styles.contactIcon}>{contact.icon}</View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>{contact.label}</Text>
                <Text style={styles.contactValue}>{contact.value}</Text>
                <Text style={styles.contactAvailable}>{contact.available}</Text>
              </View>
              <ChevronRight size={20} color="#666" />
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={styles.contactFormButton}
            onPress={() => setShowContactForm(!showContactForm)}
          >
            <Send size={20} color="#003F87" />
            <Text style={styles.contactFormButtonText}>Send Message</Text>
            <ChevronDown
              size={20}
              color="#003F87"
              style={
                showContactForm ? styles.chevronRotated : styles.chevronNormal
              }
            />
          </TouchableOpacity>

          {showContactForm && (
            <View style={styles.contactForm}>
              <TextInput
                style={styles.messageInput}
                multiline
                numberOfLines={4}
                placeholder="Describe your issue or question in detail..."
                value={supportMessage}
                onChangeText={setSupportMessage}
                textAlignVertical="top"
              />
              <TouchableOpacity
                style={styles.submitButton}
                onPress={submitSupportRequest}
              >
                <Send size={16} color="#fff" />
                <Text style={styles.submitButtonText}>Submit Request</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* FAQ Section */}
        <View style={styles.faqCard}>
          <Text style={styles.cardTitle}>Frequently Asked Questions</Text>

          {/* Category Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryFilter}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  selectedCategory === category.id &&
                    styles.categoryButtonActive,
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    selectedCategory === category.id &&
                      styles.categoryButtonTextActive,
                  ]}
                >
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* FAQ Items */}
          {filteredFAQs.map((faq) => (
            <View key={faq.id} style={styles.faqItem}>
              <TouchableOpacity
                style={styles.faqQuestion}
                onPress={() => toggleFAQ(faq.id)}
              >
                <HelpCircle size={20} color="#003F87" />
                <Text style={styles.faqQuestionText}>{faq.question}</Text>
                <ChevronDown
                  size={20}
                  color="#666"
                  style={
                    expandedFAQ === faq.id
                      ? styles.chevronRotated
                      : styles.chevronNormal
                  }
                />
              </TouchableOpacity>

              {expandedFAQ === faq.id && (
                <View style={styles.faqAnswer}>
                  <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.appInfoCard}>
          <Text style={styles.cardTitle}>App Information</Text>

          <View style={styles.appInfoItem}>
            <Text style={styles.appInfoLabel}>Version</Text>
            <Text style={styles.appInfoValue}>2.1.0</Text>
          </View>

          <View style={styles.appInfoItem}>
            <Text style={styles.appInfoLabel}>Last Updated</Text>
            <Text style={styles.appInfoValue}>December 15, 2024</Text>
          </View>

          <View style={styles.appInfoItem}>
            <Text style={styles.appInfoLabel}>Device ID</Text>
            <Text style={styles.appInfoValue}>USPS-DEV-001234</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  content: {
    flex: 1,
  },
  quickActionsCard: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  quickActions: {
    gap: 12,
  },
  quickAction: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    gap: 12,
  },
  quickActionText: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  contactCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    gap: 12,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f8f9fa",
    justifyContent: "center",
    alignItems: "center",
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  contactValue: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  contactAvailable: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  contactFormButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    marginTop: 12,
    backgroundColor: "#E8F1FF",
    borderRadius: 8,
    gap: 8,
  },
  contactFormButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#003F87",
  },
  contactForm: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  messageInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
    marginBottom: 12,
    minHeight: 100,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#003F87",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  faqCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryFilter: {
    marginBottom: 16,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
  },
  categoryButtonActive: {
    backgroundColor: "#003F87",
  },
  categoryButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  categoryButtonTextActive: {
    color: "#fff",
  },
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingVertical: 8,
  },
  faqQuestion: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  faqQuestionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  faqAnswer: {
    paddingLeft: 44,
    paddingRight: 32,
    paddingBottom: 12,
  },
  faqAnswerText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  appInfoCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  appInfoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  appInfoLabel: {
    fontSize: 14,
    color: "#666",
  },
  appInfoValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  chevronNormal: {
    transform: [{ rotate: "0deg" }],
  },
  chevronRotated: {
    transform: [{ rotate: "180deg" }],
  },
});
