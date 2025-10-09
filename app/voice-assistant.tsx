import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  Settings,
  Headphones,
  MessageSquare,
  Navigation,
  Package,
  Clock,
  CheckCircle,
  AlertTriangle,
  Zap,
} from "lucide-react-native";

interface VoiceCommand {
  id: string;
  phrase: string;
  action: string;
  category: "navigation" | "delivery" | "communication" | "system";
  description: string;
  enabled: boolean;
}

interface VoiceSession {
  id: string;
  timestamp: Date;
  command: string;
  response: string;
  success: boolean;
  duration: number;
}

export default function VoiceCommandsScreen() {
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentCommand, setCurrentCommand] = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [sensitivity, setSensitivity] = useState(75);
  const [language, setLanguage] = useState("en-US");

  const [voiceCommands] = useState<VoiceCommand[]>([
    {
      id: "1",
      phrase: "Navigate to next stop",
      action: "navigate_next",
      category: "navigation",
      description: "Opens navigation to the next delivery location",
      enabled: true,
    },
    {
      id: "2",
      phrase: "Mark package delivered",
      action: "mark_delivered",
      category: "delivery",
      description: "Marks the current package as delivered",
      enabled: true,
    },
    {
      id: "3",
      phrase: "Call customer",
      action: "call_customer",
      category: "communication",
      description: "Initiates a call to the current customer",
      enabled: true,
    },
    {
      id: "4",
      phrase: "Scan package",
      action: "scan_package",
      category: "delivery",
      description: "Opens the package scanner",
      enabled: true,
    },
    {
      id: "5",
      phrase: "What time is it",
      action: "tell_time",
      category: "system",
      description: "Announces the current time",
      enabled: true,
    },
    {
      id: "6",
      phrase: "How many stops left",
      action: "stops_remaining",
      category: "navigation",
      description: "Announces remaining stops on route",
      enabled: true,
    },
    {
      id: "7",
      phrase: "Send delivery notification",
      action: "send_notification",
      category: "communication",
      description: "Sends delivery notification to customer",
      enabled: true,
    },
    {
      id: "8",
      phrase: "Emergency assistance",
      action: "emergency",
      category: "system",
      description: "Activates emergency assistance mode",
      enabled: true,
    },
  ]);

  const [recentSessions] = useState<VoiceSession[]>([
    {
      id: "1",
      timestamp: new Date(),
      command: "Navigate to next stop",
      response: "Opening navigation to 123 Main Street",
      success: true,
      duration: 1.2,
    },
    {
      id: "2",
      timestamp: new Date(Date.now() - 300000),
      command: "Mark package delivered",
      response: "Package 1Z999AA1234567890 marked as delivered",
      success: true,
      duration: 0.8,
    },
    {
      id: "3",
      timestamp: new Date(Date.now() - 600000),
      command: "Call customer",
      response: "Sorry, I couldn't find a phone number for this customer",
      success: false,
      duration: 1.5,
    },
  ]);

  useEffect(() => {
    // Initialize voice recognition
    if (Platform.OS !== "web") {
      console.log("Initializing voice recognition...");
    }
  }, []);

  const startListening = () => {
    if (Platform.OS === "web") {
      console.log("Voice recognition not available on web");
      return;
    }

    setIsListening(true);
    setCurrentCommand("");
    console.log("Started listening for voice commands...");

    // Simulate voice recognition
    setTimeout(() => {
      setCurrentCommand("Navigate to next stop");
      setTimeout(() => {
        executeCommand("Navigate to next stop");
        setIsListening(false);
      }, 1000);
    }, 2000);
  };

  const stopListening = () => {
    setIsListening(false);
    console.log("Stopped listening");
  };

  const executeCommand = (command: string) => {
    console.log(`Executing command: ${command}`);

    const matchedCommand = voiceCommands.find(
      (cmd) => cmd.phrase.toLowerCase() === command.toLowerCase(),
    );

    if (matchedCommand) {
      switch (matchedCommand.action) {
        case "navigate_next":
          console.log("Opening navigation...");
          break;
        case "mark_delivered":
          console.log("Marking package as delivered...");
          break;
        case "call_customer":
          console.log("Calling customer...");
          break;
        case "scan_package":
          console.log("Opening scanner...");
          break;
        case "tell_time":
          console.log(`Current time: ${new Date().toLocaleTimeString()}`);
          break;
        case "stops_remaining":
          console.log("You have 8 stops remaining");
          break;
        case "send_notification":
          console.log("Sending delivery notification...");
          break;
        case "emergency":
          console.log("Activating emergency mode...");
          break;
        default:
          console.log("Command not recognized");
      }
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled(!voiceEnabled);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "navigation":
        return <Navigation size={20} color="#003F87" />;
      case "delivery":
        return <Package size={20} color="#003F87" />;
      case "communication":
        return <MessageSquare size={20} color="#003F87" />;
      case "system":
        return <Settings size={20} color="#003F87" />;
      default:
        return <Mic size={20} color="#003F87" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "navigation":
        return "#4CAF50";
      case "delivery":
        return "#2196F3";
      case "communication":
        return "#FF9800";
      case "system":
        return "#9C27B0";
      default:
        return "#666";
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Mic size={32} color="#003F87" />
          </View>
          <Text style={styles.title}>Voice Commands</Text>
          <Text style={styles.subtitle}>
            Hands-free control for safer driving
          </Text>
        </View>

        {/* Voice Control Panel */}
        <View style={styles.controlPanel}>
          <View style={styles.statusIndicator}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: voiceEnabled ? "#4CAF50" : "#F44336" },
              ]}
            />
            <Text style={styles.statusText}>
              Voice Control {voiceEnabled ? "Enabled" : "Disabled"}
            </Text>
            <TouchableOpacity onPress={toggleVoice}>
              {voiceEnabled ? (
                <Volume2 size={24} color="#4CAF50" />
              ) : (
                <VolumeX size={24} color="#F44336" />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.listeningPanel}>
            <TouchableOpacity
              style={[styles.micButton, isListening && styles.micButtonActive]}
              onPress={isListening ? stopListening : startListening}
              disabled={!voiceEnabled}
            >
              {isListening ? (
                <MicOff size={32} color="#fff" />
              ) : (
                <Mic size={32} color="#fff" />
              )}
            </TouchableOpacity>

            <View style={styles.commandDisplay}>
              <Text style={styles.commandLabel}>
                {isListening ? "Listening..." : "Tap to speak"}
              </Text>
              {currentCommand && (
                <Text style={styles.currentCommand}>{currentCommand}</Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => setShowSettings(true)}
          >
            <Settings size={20} color="#003F87" />
            <Text style={styles.settingsButtonText}>Voice Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Available Commands */}
        <View style={styles.commandsSection}>
          <Text style={styles.sectionTitle}>Available Commands</Text>

          {["navigation", "delivery", "communication", "system"].map(
            (category) => (
              <View key={category} style={styles.categorySection}>
                <View style={styles.categoryHeader}>
                  {getCategoryIcon(category)}
                  <Text style={styles.categoryTitle}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </Text>
                </View>

                {voiceCommands
                  .filter((cmd) => cmd.category === category)
                  .map((command) => (
                    <View key={command.id} style={styles.commandCard}>
                      <View style={styles.commandHeader}>
                        <Text style={styles.commandPhrase}>
                          "{command.phrase}"
                        </Text>
                        <View
                          style={[
                            styles.enabledBadge,
                            {
                              backgroundColor: command.enabled
                                ? "#4CAF50"
                                : "#ccc",
                            },
                          ]}
                        >
                          <CheckCircle size={12} color="#fff" />
                        </View>
                      </View>
                      <Text style={styles.commandDescription}>
                        {command.description}
                      </Text>
                    </View>
                  ))}
              </View>
            ),
          )}
        </View>

        {/* Recent Sessions */}
        <View style={styles.sessionsSection}>
          <Text style={styles.sectionTitle}>Recent Voice Sessions</Text>

          {recentSessions.map((session) => (
            <View key={session.id} style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionCommand}>"{session.command}"</Text>
                  <Text style={styles.sessionTime}>
                    {session.timestamp.toLocaleTimeString()}
                  </Text>
                </View>

                <View style={styles.sessionStatus}>
                  {session.success ? (
                    <CheckCircle size={20} color="#4CAF50" />
                  ) : (
                    <AlertTriangle size={20} color="#F44336" />
                  )}
                  <Text style={styles.sessionDuration}>
                    {session.duration}s
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  styles.sessionResponse,
                  { color: session.success ? "#333" : "#F44336" },
                ]}
              >
                {session.response}
              </Text>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionButton}>
              <Headphones size={24} color="#003F87" />
              <Text style={styles.actionText}>Audio Test</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Zap size={24} color="#003F87" />
              <Text style={styles.actionText}>Train Commands</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Volume2 size={24} color="#003F87" />
              <Text style={styles.actionText}>Volume Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <MessageSquare size={24} color="#003F87" />
              <Text style={styles.actionText}>Command Help</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSettings(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Voice Settings</Text>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Sensitivity</Text>
              <View style={styles.sensitivityContainer}>
                <Text style={styles.sensitivityValue}>{sensitivity}%</Text>
              </View>
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Language</Text>
              <TouchableOpacity style={styles.languageSelector}>
                <Text style={styles.languageText}>English (US)</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Wake Word</Text>
              <TouchableOpacity style={styles.wakeWordSelector}>
                <Text style={styles.wakeWordText}>Hey USPS</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowSettings(false)}
            >
              <Text style={styles.modalCloseText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 20,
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
  controlPanel: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statusIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
    flex: 1,
  },
  listeningPanel: {
    alignItems: "center",
    marginBottom: 20,
  },
  micButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#003F87",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  micButtonActive: {
    backgroundColor: "#F44336",
  },
  commandDisplay: {
    alignItems: "center",
  },
  commandLabel: {
    fontSize: 16,
    color: "#666",
    marginBottom: 8,
  },
  currentCommand: {
    fontSize: 18,
    color: "#003F87",
    fontWeight: "600",
    textAlign: "center",
  },
  settingsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f9fa",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  settingsButtonText: {
    fontSize: 14,
    color: "#003F87",
    fontWeight: "500",
  },
  commandsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  categorySection: {
    marginBottom: 20,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  commandCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  commandHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  commandPhrase: {
    fontSize: 14,
    fontWeight: "600",
    color: "#003F87",
    flex: 1,
  },
  enabledBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  commandDescription: {
    fontSize: 12,
    color: "#666",
    lineHeight: 16,
  },
  sessionsSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sessionCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionCommand: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  sessionTime: {
    fontSize: 12,
    color: "#666",
  },
  sessionStatus: {
    alignItems: "center",
    gap: 4,
  },
  sessionDuration: {
    fontSize: 12,
    color: "#666",
  },
  sessionResponse: {
    fontSize: 14,
    lineHeight: 18,
  },
  quickActions: {
    paddingHorizontal: 20,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionButton: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  actionText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
    marginTop: 8,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: "90%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  settingLabel: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  sensitivityContainer: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  sensitivityValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
  languageSelector: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  languageText: {
    fontSize: 14,
    color: "#333",
  },
  wakeWordSelector: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  wakeWordText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
  },
  modalCloseButton: {
    backgroundColor: "#003F87",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  modalCloseText: {
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },
});
