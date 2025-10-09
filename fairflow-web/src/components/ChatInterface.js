import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors, Typography, Spacing } from '../constants';
import { useRealTime } from '../context/RealTimeContext';
import { useApp } from '../context/AppContext';

const ChatInterface = ({ orderId, recipientId, recipientName, recipientType = 'driver' }) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef(null);
  const { state: realTimeState, actions: realTimeActions } = useRealTime();
  const { state: appState } = useApp();

  const messages = realTimeState.chatMessages.get(orderId) || [];

  useEffect(() => {
    // Subscribe to order chat when component mounts
    realTimeActions.subscribeToOrder(orderId);
    
    return () => {
      // Unsubscribe when component unmounts
      realTimeActions.unsubscribeFromOrder(orderId);
    };
  }, [orderId]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const sendMessage = () => {
    if (message.trim().length === 0) return;

    const messageData = {
      id: Date.now(),
      text: message.trim(),
      senderId: appState.user?.id,
      senderName: `${appState.user?.firstName} ${appState.user?.lastName}`,
      recipientId: recipientId,
      timestamp: new Date().toISOString(),
      type: 'text'
    };

    // Send via WebSocket
    realTimeActions.sendChatMessage(orderId, messageData, recipientId);

    // Clear input
    setMessage('');
  };

  const sendQuickMessage = (quickMessage) => {
    const messageData = {
      id: Date.now(),
      text: quickMessage,
      senderId: appState.user?.id,
      senderName: `${appState.user?.firstName} ${appState.user?.lastName}`,
      recipientId: recipientId,
      timestamp: new Date().toISOString(),
      type: 'quick'
    };

    realTimeActions.sendChatMessage(orderId, messageData, recipientId);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isMyMessage = (msg) => {
    return msg.senderId === appState.user?.id;
  };

  const quickMessages = [
    "I'm on my way!",
    "Running 5 minutes late",
    "I'm here",
    "Thank you!",
    "Where should I meet you?",
    "Please call me"
  ];

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat with {recipientName}</Text>
        <Text style={styles.headerSubtitle}>
          {recipientType === 'driver' ? '🚗 Driver' : '🏪 Service Provider'}
        </Text>
        {realTimeState.isConnected && (
          <View style={styles.connectionStatus}>
            <View style={styles.onlineIndicator} />
            <Text style={styles.onlineText}>Online</Text>
          </View>
        )}
      </View>

      {/* Messages */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>💬</Text>
            <Text style={styles.emptyStateText}>
              Start a conversation with your {recipientType}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              Messages are encrypted and secure
            </Text>
          </View>
        ) : (
          messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageContainer,
                isMyMessage(msg) ? styles.myMessageContainer : styles.theirMessageContainer
              ]}
            >
              <View
                style={[
                  styles.messageBubble,
                  isMyMessage(msg) ? styles.myMessageBubble : styles.theirMessageBubble,
                  msg.type === 'quick' && styles.quickMessageBubble
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    isMyMessage(msg) ? styles.myMessageText : styles.theirMessageText
                  ]}
                >
                  {msg.text}
                </Text>
                <Text
                  style={[
                    styles.messageTime,
                    isMyMessage(msg) ? styles.myMessageTime : styles.theirMessageTime
                  ]}
                >
                  {formatTime(msg.timestamp)}
                </Text>
              </View>
              
              {!isMyMessage(msg) && (
                <Text style={styles.senderName}>{msg.senderName}</Text>
              )}
            </View>
          ))
        )}
        
        {isTyping && (
          <View style={styles.typingIndicator}>
            <Text style={styles.typingText}>{recipientName} is typing...</Text>
          </View>
        )}
      </ScrollView>

      {/* Quick Messages */}
      <ScrollView 
        horizontal 
        style={styles.quickMessagesContainer}
        contentContainerStyle={styles.quickMessagesContent}
        showsHorizontalScrollIndicator={false}
      >
        {quickMessages.map((quickMsg, index) => (
          <TouchableOpacity
            key={index}
            style={styles.quickMessageButton}
            onPress={() => sendQuickMessage(quickMsg)}
          >
            <Text style={styles.quickMessageText}>{quickMsg}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Type a message..."
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={500}
          onSubmitEditing={sendMessage}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            message.trim().length === 0 && styles.sendButtonDisabled
          ]}
          onPress={sendMessage}
          disabled={message.trim().length === 0}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>

      {/* Connection Status */}
      {!realTimeState.isConnected && (
        <View style={styles.disconnectedBanner}>
          <Text style={styles.disconnectedText}>
            ⚠️ Connection lost. Messages will be sent when reconnected.
          </Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  onlineIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
    marginRight: Spacing.xs,
  },
  onlineText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.success,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: Spacing.lg,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xl * 2,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: Spacing.lg,
  },
  emptyStateText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  emptyStateSubtext: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  messageContainer: {
    marginBottom: Spacing.md,
  },
  myMessageContainer: {
    alignItems: 'flex-end',
  },
  theirMessageContainer: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: 18,
  },
  myMessageBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  theirMessageBubble: {
    backgroundColor: Colors.backgroundSecondary,
    borderBottomLeftRadius: 4,
  },
  quickMessageBubble: {
    opacity: 0.8,
  },
  messageText: {
    fontSize: Typography.fontSize.base,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.base,
  },
  myMessageText: {
    color: Colors.white,
  },
  theirMessageText: {
    color: Colors.textPrimary,
  },
  messageTime: {
    fontSize: Typography.fontSize.xs,
    marginTop: Spacing.xs,
  },
  myMessageTime: {
    color: Colors.white + '80',
  },
  theirMessageTime: {
    color: Colors.textSecondary,
  },
  senderName: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    marginLeft: Spacing.sm,
  },
  typingIndicator: {
    alignItems: 'flex-start',
    marginTop: Spacing.md,
  },
  typingText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  quickMessagesContainer: {
    maxHeight: 50,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  quickMessagesContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  quickMessageButton: {
    backgroundColor: Colors.backgroundSecondary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    marginRight: Spacing.md,
  },
  quickMessageText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textPrimary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.lg,
    backgroundColor: Colors.backgroundSecondary,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginRight: Spacing.md,
    maxHeight: 100,
    fontSize: Typography.fontSize.base,
    backgroundColor: Colors.background,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: Colors.gray300,
  },
  sendButtonText: {
    color: Colors.white,
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
  },
  disconnectedBanner: {
    backgroundColor: Colors.warning + '20',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.warning,
  },
  disconnectedText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.warning,
    textAlign: 'center',
  },
});

export default ChatInterface;
