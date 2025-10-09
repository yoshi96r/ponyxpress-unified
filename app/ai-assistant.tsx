import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

import { Send, Bot, User, MapPin, Package } from "lucide-react-native";
import { useRorkAgent, createRorkTool } from "../mocks/rork-toolkit-sdk";
import { z } from "zod";
import { router } from "expo-router";

export default function AIAssistantScreen() {
  const [input, setInput] = useState<string>("");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const { messages, sendMessage } = useRorkAgent({
    tools: {
      navigateToLocation: createRorkTool({
        description: "Navigate to a specific delivery location or address",
        zodSchema: z.object({
          address: z.string().describe("The delivery address to navigate to"),
          stopId: z.string().optional().describe("Optional stop ID if known"),
        }),
        execute(input) {
          router.push("/map");
          console.log(`Navigation initiated to ${input.address}`);
        },
      }),

      scanPackage: createRorkTool({
        description: "Open package scanner to scan a package barcode",
        zodSchema: z.object({
          reason: z
            .string()
            .optional()
            .describe("Reason for scanning (pickup, delivery, etc.)"),
        }),
        execute(input) {
          router.push("/scanner");
          console.log("Package scanner opened");
        },
      }),

      checkWeather: createRorkTool({
        description: "Check current weather conditions for delivery route",
        zodSchema: z.object({
          location: z
            .string()
            .optional()
            .describe("Specific location to check weather for"),
        }),
        execute(input) {
          router.push("/weather");
          console.log(
            `Weather information opened${input.location ? ` for ${input.location}` : ""}`,
          );
        },
      }),

      findPackage: createRorkTool({
        description:
          "Search for a specific package by tracking number or address",
        zodSchema: z.object({
          trackingNumber: z
            .string()
            .optional()
            .describe("Package tracking number"),
          address: z.string().optional().describe("Delivery address"),
        }),
        execute(input) {
          router.push("/package-search");
          console.log(
            `Package search opened${input.trackingNumber ? ` for tracking number ${input.trackingNumber}` : ""}${input.address ? ` for address ${input.address}` : ""}`,
          );
        },
      }),

      reportIssue: createRorkTool({
        description: "Report a delivery issue or problem",
        zodSchema: z.object({
          issueType: z
            .enum([
              "damaged_package",
              "wrong_address",
              "customer_unavailable",
              "vehicle_problem",
              "other",
            ])
            .describe("Type of issue"),
          description: z.string().describe("Description of the issue"),
        }),
        execute(input) {
          console.log(
            `Issue reported: ${input.issueType} - ${input.description}. This has been logged for supervisor review.`,
          );
        },
      }),

      getRouteInfo: createRorkTool({
        description: "Get information about current route status and progress",
        zodSchema: z.object({
          infoType: z
            .enum([
              "progress",
              "next_stop",
              "remaining_packages",
              "estimated_completion",
            ])
            .describe("Type of route information requested"),
        }),
        execute(input) {
          const mockData = {
            progress: "65% complete - 23 of 35 packages delivered",
            next_stop: "1247 Oak Street - Priority package delivery",
            remaining_packages: "12 packages remaining on route",
            estimated_completion: "Estimated completion: 4:30 PM",
          };

          console.log(mockData[input.infoType]);
        },
      }),
    },
  });

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput("");
    setIsTyping(true);

    try {
      await sendMessage(userMessage);
    } catch (error) {
      console.error("Send message error:", error);
      if (Platform.OS !== "web") {
        Alert.alert("Error", "Failed to send message. Please try again.");
      } else {
        console.log("Error: Failed to send message. Please try again.");
      }
    } finally {
      setIsTyping(false);
    }
  };

  const quickActions = [
    { text: "Where is my next stop?", icon: MapPin },
    { text: "Scan a package", icon: Package },
    { text: "Check weather conditions", icon: Bot },
    { text: "Report a delivery issue", icon: Bot },
  ];

  const handleQuickAction = (text: string) => {
    if (!text.trim() || text.length > 100) return;
    const sanitizedText = text.trim();
    setInput(sanitizedText);
  };

  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Bot size={24} color="#003F87" />
          </View>
          <View>
            <Text style={styles.headerTitle}>USPS AI Assistant</Text>
            <Text style={styles.headerSubtitle}>Your delivery companion</Text>
          </View>
        </View>

        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
        >
          {messages.length === 0 && (
            <View style={styles.welcomeContainer}>
              <Bot size={48} color="#003F87" />
              <Text style={styles.welcomeTitle}>
                Welcome to USPS AI Assistant!
              </Text>
              <Text style={styles.welcomeText}>
                I can help you with deliveries, navigation, package tracking,
                weather updates, and more. Just ask me anything!
              </Text>

              <View style={styles.quickActionsContainer}>
                <Text style={styles.quickActionsTitle}>Quick Actions:</Text>
                {quickActions.map((action) => {
                  const IconComponent = action.icon;
                  return (
                    <TouchableOpacity
                      key={action.text}
                      style={styles.quickActionButton}
                      onPress={() => handleQuickAction(action.text)}
                    >
                      <IconComponent size={16} color="#003F87" />
                      <Text style={styles.quickActionText}>{action.text}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {messages.map((message) => (
            <View key={message.id} style={styles.messageContainer}>
              <View
                style={[
                  styles.messageBubble,
                  message.role === "user"
                    ? styles.userMessage
                    : styles.assistantMessage,
                ]}
              >
                <View style={styles.messageHeader}>
                  {message.role === "user" ? (
                    <User size={16} color="#fff" />
                  ) : (
                    <Bot size={16} color="#003F87" />
                  )}
                  <Text
                    style={[
                      styles.messageRole,
                      message.role === "user"
                        ? styles.userRole
                        : styles.assistantRole,
                    ]}
                  >
                    {message.role === "user" ? "You" : "Assistant"}
                  </Text>
                </View>

                {message.parts.map((part, i) => {
                  switch (part.type) {
                    case "text":
                      return (
                        <Text
                          key={`${message.id}-${i}`}
                          style={[
                            styles.messageText,
                            message.role === "user"
                              ? styles.userText
                              : styles.assistantText,
                          ]}
                        >
                          {part.text}
                        </Text>
                      );
                    case "tool":
                      switch (part.state) {
                        case "input-streaming":
                        case "input-available":
                          return (
                            <View
                              key={`${message.id}-${i}`}
                              style={styles.toolContainer}
                            >
                              <Text style={styles.toolText}>
                                🔧 Executing: {part.toolName}
                              </Text>
                            </View>
                          );
                        case "output-available":
                          return (
                            <View
                              key={`${message.id}-${i}`}
                              style={styles.toolContainer}
                            >
                              <Text style={styles.toolText}>
                                ✅ Completed: {part.toolName}
                              </Text>
                            </View>
                          );
                        case "output-error":
                          return (
                            <View
                              key={`${message.id}-${i}`}
                              style={styles.toolErrorContainer}
                            >
                              <Text style={styles.toolErrorText}>
                                ❌ Error: {part.errorText}
                              </Text>
                            </View>
                          );
                      }
                  }
                })}
              </View>
            </View>
          ))}

          {isTyping && (
            <View style={styles.typingContainer}>
              <View style={styles.typingBubble}>
                <Bot size={16} color="#003F87" />
                <Text style={styles.typingText}>Assistant is typing...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            placeholder="Ask me anything about your deliveries..."
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              !input.trim() && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!input.trim() || isTyping}
          >
            <Send size={20} color={input.trim() ? "#fff" : "#ccc"} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E8F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
  },
  welcomeContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 16,
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  quickActionsContainer: {
    width: "100%",
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  quickActionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  quickActionText: {
    fontSize: 14,
    color: "#333",
    marginLeft: 8,
  },
  messageContainer: {
    marginBottom: 16,
  },
  messageBubble: {
    borderRadius: 16,
    padding: 12,
    maxWidth: "80%",
  },
  userMessage: {
    backgroundColor: "#003F87",
    alignSelf: "flex-end",
  },
  assistantMessage: {
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  messageHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  messageRole: {
    fontSize: 12,
    fontWeight: "bold",
    marginLeft: 4,
  },
  userRole: {
    color: "#fff",
  },
  assistantRole: {
    color: "#003F87",
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  userText: {
    color: "#fff",
  },
  assistantText: {
    color: "#333",
  },
  toolContainer: {
    backgroundColor: "#E8F1FF",
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  toolText: {
    fontSize: 12,
    color: "#003F87",
  },
  toolErrorContainer: {
    backgroundColor: "#FFEBEE",
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  toolErrorText: {
    fontSize: 12,
    color: "#F44336",
  },
  typingContainer: {
    marginBottom: 16,
  },
  typingBubble: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 16,
    alignSelf: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  typingText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
    fontStyle: "italic",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 20,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    maxHeight: 100,
    marginRight: 12,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#003F87",
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "#e0e0e0",
  },
});
