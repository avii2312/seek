import { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import {
  ChevronLeft,
  Send,
  Video,
  MoreVertical,
  Phone,
} from 'lucide-react-native';
import { format, isToday, isYesterday } from 'date-fns';
import { useChatStore, useAuthStore } from '../../../src/stores';
import { socketService, apiService } from '../../../src/services';
import { Avatar, Button } from '../../../src/components/ui';
import { Colors, Typography } from '../../../src/constants';
import { Message, Conversation } from '../../../src/types';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const {
    messages,
    typingUsers,
    fetchMessages,
    addMessage,
    addTypingUser,
    removeTypingUser,
    markMessagesRead,
  } = useChatStore();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const conversationMessages = messages[id || ''] || [];
  const isOtherUserTyping = typingUsers[id || '']?.length > 0;

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      try {
        const result = await apiService.getConversation(id);
        setConversation(result.conversation);
        await fetchMessages(id);
      } catch (error) {
        console.error('Load chat error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();

    // Join socket room
    socketService.joinConversation(id);
    socketService.markAsRead(id);

    // Set up socket listeners
    const unsubMessage = socketService.onNewMessage((message) => {
      if (message.conversationId === id) {
        addMessage(id, message);
        socketService.markAsRead(id);
      }
    });

    const unsubTyping = socketService.onUserTyping(({ conversationId, userId }) => {
      if (conversationId === id && userId !== user?.id) {
        addTypingUser(id, userId);
      }
    });

    const unsubStopTyping = socketService.onUserStoppedTyping(
      ({ conversationId, userId }) => {
        if (conversationId === id) {
          removeTypingUser(id, userId);
        }
      }
    );

    const unsubRead = socketService.onMessagesRead(({ conversationId }) => {
      if (conversationId === id) {
        markMessagesRead(id);
      }
    });

    return () => {
      socketService.leaveConversation(id);
      unsubMessage();
      unsubTyping();
      unsubStopTyping();
      unsubRead();
    };
  }, [id]);

  const handleSend = useCallback(async () => {
    if (!inputText.trim() || !id || !user) return;

    const content = inputText.trim();
    setInputText('');
    setIsSending(true);

    // Stop typing indicator
    socketService.stopTyping(id);

    // Send via socket
    socketService.sendMessage(id, content, user.id);

    setIsSending(false);
  }, [inputText, id, user]);

  const handleInputChange = (text: string) => {
    setInputText(text);

    if (!id) return;

    // Handle typing indicator
    if (text.length > 0) {
      socketService.startTyping(id);

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Stop typing after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        socketService.stopTyping(id);
      }, 2000);
    } else {
      socketService.stopTyping(id);
    }
  };

  const handleVideoCall = async () => {
    // Open Google Meet
    const meetUrl = `https://meet.google.com/new`;
    await WebBrowser.openBrowserAsync(meetUrl);
  };

  const formatMessageTime = (date: string) => {
    const d = new Date(date);
    return format(d, 'HH:mm');
  };

  const formatDateHeader = (date: string) => {
    const d = new Date(date);
    if (isToday(d)) return 'Today';
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'MMMM d, yyyy');
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isOwn = item.senderId === user?.id;
    const showDateHeader =
      index === 0 ||
      formatDateHeader(item.createdAt) !==
        formatDateHeader(conversationMessages[index - 1]?.createdAt);

    return (
      <>
        {showDateHeader && (
          <View style={styles.dateHeader}>
            <Text style={styles.dateHeaderText}>
              {formatDateHeader(item.createdAt)}
            </Text>
          </View>
        )}

        <View
          style={[
            styles.messageContainer,
            isOwn ? styles.ownMessage : styles.otherMessage,
          ]}
        >
          {!isOwn && (
            <Avatar
              uri={conversation?.otherUser.avatar}
              name={conversation?.otherUser.name}
              size="sm"
            />
          )}

          <View
            style={[
              styles.messageBubble,
              isOwn ? styles.ownBubble : styles.otherBubble,
            ]}
          >
            {item.messageType === 'meet_link' ? (
              <TouchableOpacity
                onPress={() => WebBrowser.openBrowserAsync(item.content)}
              >
                <View style={styles.meetLink}>
                  <Video size={16} color={Colors.primary[500]} />
                  <Text style={styles.meetLinkText}>Join Video Call</Text>
                </View>
              </TouchableOpacity>
            ) : (
              <Text
                style={[
                  styles.messageText,
                  isOwn ? styles.ownText : styles.otherText,
                ]}
              >
                {item.content}
              </Text>
            )}

            <View style={styles.messageFooter}>
              <Text
                style={[
                  styles.messageTime,
                  isOwn ? styles.ownTime : styles.otherTime,
                ]}
              >
                {formatMessageTime(item.createdAt)}
              </Text>
              {isOwn && item.isRead && (
                <Text style={styles.readIndicator}>Read</Text>
              )}
            </View>
          </View>
        </View>
      </>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={28} color={Colors.neutral[800]} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.headerProfile}>
          <Avatar
            uri={conversation?.otherUser.avatar}
            name={conversation?.otherUser.name}
            size="md"
            showOnlineStatus
            isOnline={conversation?.otherUser.isOnline}
          />
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>
              {conversation?.otherUser.name || 'Anonymous'}
            </Text>
            <Text style={styles.headerStatus}>
              {conversation?.otherUser.isOnline
                ? 'Online'
                : conversation?.otherUser.lastSeenAt
                ? `Last seen ${format(
                    new Date(conversation.otherUser.lastSeenAt),
                    'HH:mm'
                  )}`
                : 'Offline'}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleVideoCall} style={styles.iconButton}>
            <Video size={22} color={Colors.primary[500]} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <MoreVertical size={22} color={Colors.neutral[600]} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.chatContainer}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={conversationMessages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          inverted={false}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
        />

        {/* Typing Indicator */}
        {isOtherUserTyping && (
          <View style={styles.typingContainer}>
            <View style={styles.typingBubble}>
              <View style={styles.typingDots}>
                <View style={[styles.dot, styles.dot1]} />
                <View style={[styles.dot, styles.dot2]} />
                <View style={[styles.dot, styles.dot3]} />
              </View>
            </View>
          </View>
        )}

        {/* Input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={handleInputChange}
              placeholder="Type a message..."
              placeholderTextColor={Colors.neutral[400]}
              multiline
              maxLength={1000}
            />
          </View>

          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim() || isSending}
            style={[
              styles.sendButton,
              (!inputText.trim() || isSending) && styles.sendButtonDisabled,
            ]}
          >
            <LinearGradient
              colors={
                inputText.trim()
                  ? Colors.gradients.primary
                  : [Colors.neutral[300], Colors.neutral[300]]
              }
              style={styles.sendButtonGradient}
            >
              <Send size={20} color={Colors.white} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  backButton: {
    padding: 8,
  },
  headerProfile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: 4,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[900],
  },
  headerStatus: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    padding: 8,
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  dateHeader: {
    alignItems: 'center',
    marginVertical: 16,
  },
  dateHeaderText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
    backgroundColor: Colors.neutral[200],
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  ownMessage: {
    justifyContent: 'flex-end',
  },
  otherMessage: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  ownBubble: {
    backgroundColor: Colors.primary[500],
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 4,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  messageText: {
    fontSize: Typography.fontSize.base,
    lineHeight: 22,
  },
  ownText: {
    color: Colors.white,
  },
  otherText: {
    color: Colors.neutral[900],
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  messageTime: {
    fontSize: Typography.fontSize.xs,
  },
  ownTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  otherTime: {
    color: Colors.neutral[400],
  },
  readIndicator: {
    fontSize: Typography.fontSize.xs,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  meetLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary[50],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  meetLinkText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.primary[600],
  },
  typingContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  typingBubble: {
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 20,
    borderBottomLeftRadius: 4,
    alignSelf: 'flex-start',
  },
  typingDots: {
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.neutral[400],
  },
  dot1: {
    opacity: 0.4,
  },
  dot2: {
    opacity: 0.7,
  },
  dot3: {
    opacity: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[200],
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: Colors.neutral[100],
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 120,
  },
  input: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[900],
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
