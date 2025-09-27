import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Mic, MicOff, Volume2, Settings, Play, Square } from 'lucide-react-native';
import { Audio } from 'expo-av';

type VoiceCommand = {
  id: string;
  phrase: string;
  action: string;
  description: string;
  enabled: boolean;
};

const DEFAULT_COMMANDS: VoiceCommand[] = [
  {
    id: '1',
    phrase: 'Start route',
    action: 'navigate_route',
    description: 'Navigate to route map',
    enabled: true,
  },
  {
    id: '2',
    phrase: 'Scan package',
    action: 'open_scanner',
    description: 'Open package scanner',
    enabled: true,
  },
  {
    id: '3',
    phrase: 'Mark delivered',
    action: 'mark_delivered',
    description: 'Mark current package as delivered',
    enabled: true,
  },
  {
    id: '4',
    phrase: 'Next stop',
    action: 'next_stop',
    description: 'Navigate to next delivery stop',
    enabled: true,
  },
  {
    id: '5',
    phrase: 'Call customer',
    action: 'call_customer',
    description: 'Call current delivery customer',
    enabled: true,
  },
  {
    id: '6',
    phrase: 'Emergency help',
    action: 'emergency',
    description: 'Open emergency assistance',
    enabled: true,
  },
  {
    id: '7',
    phrase: 'Weather update',
    action: 'check_weather',
    description: 'Check current weather conditions',
    enabled: true,
  },
  {
    id: '8',
    phrase: 'End of day',
    action: 'end_day',
    description: 'Complete end of day procedures',
    enabled: true,
  },
];

export default function VoiceCommandsScreen() {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isEnabled, setIsEnabled] = useState<boolean>(true);
  const [commands, setCommands] = useState<VoiceCommand[]>(DEFAULT_COMMANDS);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [lastCommand, setLastCommand] = useState<string>('');
  const [permissionResponse, requestPermission] = Audio.usePermissions();

  useEffect(() => {
    return () => {
      if (recording) {
        recording.stopAndUnloadAsync();
      }
    };
  }, [recording]);

  const startListening = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Not Supported', 'Voice commands are not supported on web.');
      return;
    }

    try {
      if (permissionResponse?.status !== 'granted') {
        console.log('Requesting permission..');
        await requestPermission();
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      console.log('Starting recording..');
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(newRecording);
      setIsListening(true);
      console.log('Recording started');

      // Auto-stop after 5 seconds
      setTimeout(() => {
        if (newRecording) {
          stopListening();
        }
      }, 5000);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Error', 'Failed to start voice recognition.');
    }
  };

  const stopListening = async () => {
    if (!recording) return;

    try {
      console.log('Stopping recording..');
      setIsListening(false);
      await recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
      });
      const uri = recording.getURI();
      console.log('Recording stopped and stored at', uri);
      setRecording(null);

      // Simulate voice processing
      processVoiceCommand('scan package'); // Mock result
    } catch (err) {
      console.error('Failed to stop recording', err);
    }
  };

  const processVoiceCommand = (recognizedText: string) => {
    const lowerText = recognizedText.toLowerCase();
    setLastCommand(recognizedText);

    const matchedCommand = commands.find(
      (cmd) => cmd.enabled && lowerText.includes(cmd.phrase.toLowerCase())
    );

    if (matchedCommand) {
      executeCommand(matchedCommand);
    } else {
      Alert.alert(
        'Command Not Recognized',
        `"${recognizedText}" is not a recognized command. Please try again.`
      );
    }
  };

  const executeCommand = (command: VoiceCommand) => {
    Alert.alert(
      'Voice Command Executed',
      `Executing: ${command.description}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Execute',
          onPress: () => {
            switch (command.action) {
              case 'navigate_route':
                router.push('/map');
                break;
              case 'open_scanner':
                router.push('/scanner');
                break;
              case 'emergency':
                router.push('/emergency');
                break;
              case 'check_weather':
                router.push('/weather');
                break;
              case 'end_day':
                router.push('/end-of-day');
                break;
              default:
                Alert.alert('Action', `Would execute: ${command.action}`);
            }
          },
        },
      ]
    );
  };

  const toggleCommand = (commandId: string) => {
    setCommands((prev) =>
      prev.map((cmd) =>
        cmd.id === commandId ? { ...cmd, enabled: !cmd.enabled } : cmd
      )
    );
  };

  const testCommand = (command: VoiceCommand) => {
    processVoiceCommand(command.phrase);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Mic size={48} color="#003F87" />
          </View>
          <Text style={styles.title}>Voice Commands</Text>
          <Text style={styles.subtitle}>
            Control your USPS Driver App with voice commands
          </Text>
        </View>

        <View style={styles.controlCard}>
          <View style={styles.controlRow}>
            <Text style={styles.controlLabel}>Voice Commands:</Text>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                { backgroundColor: isEnabled ? '#4CAF50' : '#ccc' },
              ]}
              onPress={() => setIsEnabled(!isEnabled)}
            >
              <Text style={styles.toggleButtonText}>
                {isEnabled ? 'Enabled' : 'Disabled'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.listenButton,
              { backgroundColor: isListening ? '#F44336' : '#003F87' },
              !isEnabled && styles.disabledButton,
            ]}
            onPress={isListening ? stopListening : startListening}
            disabled={!isEnabled}
          >
            {isListening ? (
              <MicOff size={24} color="#fff" />
            ) : (
              <Mic size={24} color="#fff" />
            )}
            <Text style={styles.listenButtonText}>
              {isListening ? 'Stop Listening' : 'Start Listening'}
            </Text>
          </TouchableOpacity>

          {lastCommand && (
            <View style={styles.lastCommandContainer}>
              <Text style={styles.lastCommandLabel}>Last Command:</Text>
              <Text style={styles.lastCommandText}>"{lastCommand}"</Text>
            </View>
          )}
        </View>

        <View style={styles.commandsSection}>
          <Text style={styles.sectionTitle}>Available Commands</Text>
          
          {commands.map((command) => (
            <View key={command.id} style={styles.commandCard}>
              <View style={styles.commandHeader}>
                <View style={styles.commandInfo}>
                  <Text style={styles.commandPhrase}>"{command.phrase}"</Text>
                  <Text style={styles.commandDescription}>{command.description}</Text>
                </View>
                
                <View style={styles.commandActions}>
                  <TouchableOpacity
                    style={styles.testButton}
                    onPress={() => testCommand(command)}
                  >
                    <Play size={16} color="#003F87" />
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.enableButton,
                      { backgroundColor: command.enabled ? '#4CAF50' : '#ccc' },
                    ]}
                    onPress={() => toggleCommand(command.id)}
                  >
                    <Text style={styles.enableButtonText}>
                      {command.enabled ? 'ON' : 'OFF'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>Voice Command Tips</Text>
          <Text style={styles.tipsText}>
            • Speak clearly and at normal volume{"\n"}
            • Use exact phrases as shown above{"\n"}
            • Ensure quiet environment for best results{"\n"}
            • Commands work while app is in foreground{"\n"}
            • Hold phone close to your mouth
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F1FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  controlCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  controlLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  toggleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  toggleButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  listenButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  listenButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  lastCommandContainer: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
  },
  lastCommandLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  lastCommandText: {
    fontSize: 14,
    color: '#333',
    fontStyle: 'italic',
  },
  commandsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  commandCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  commandHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  commandInfo: {
    flex: 1,
  },
  commandPhrase: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#003F87',
    marginBottom: 4,
  },
  commandDescription: {
    fontSize: 14,
    color: '#666',
  },
  commandActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  testButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8F1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  enableButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  enableButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  tipsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  tipsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});