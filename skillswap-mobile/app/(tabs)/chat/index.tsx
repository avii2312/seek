import { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MessageCircle, Search } from 'lucide-react-native';
import { formatDistanceToNow } from 'date-fns';
import { useChatStore, useAuthStore } from '../../../src/stores';
import { socketService } from '../../../src/services';
import { Avatar, GlassmorphicCard, Input } from '../../../src/components/ui';
import { Colors, Typography } from '../../../src/constants';
import { Conversation } from '../../../src/types';

export default function ChatListScreen() {
  const { user } = useAuthStore();
  const {
    conversations,
    isLoadingConversations,
    fetchConversations,
    setUserOnline,
    setUserOffline,
    addMessage,
  } = useChatStore();

  useEffect(() => {
    fetchConversations();

    // Set up socket listeners
    const unsubOnline = socketService.onUserOnline((userId) => {
      setUserOnline(userId);
    });

    const unsubOffline = socketService.onUserOffline((userId) => {
      setUserOffline(userId);
    });

    const unsubMessage = socketService.onNewMessageNotification(({ message }) => {
      addMessage(message.conversationId, message);
    });

    return () => {
      unsubOnline();
      unsubOffline();
      unsubMessage();
    };
  }, []);

  const handleRefresh = useCallback(() => {
    fetchConversations();
  }, [fetchConversations]);

  const handleConversationPress = (conversation: Conversation) => {
    router.push(`/(tabs)/chat/${conversation.id}`);
  };

  const renderConversation = ({ item }: { item: Conversation }) => {
    const lastMessageTime = item.lastMessageAt
      ? formatDistanceToNow(new Date(item.lastMessageAt), { addSuffix: true })
      : '';

    const isOwnMessage = item.lastMessage?.senderId === user?.id;

    return (
      <TouchableOpacity
        onPress={() => handleConversationPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.conversationItem}>
          <Avatar
            uri={item.otherUser.avatar}
            name={item.otherUser.name}
            size="lg"
            showOnlineStatus
            isOnline={item.otherUser.isOnline}
          />

          <View style={styles.conversationContent}>
            <View style={styles.conversationHeader}>
              <Text style={styles.conversationName} numberOfLines={1}>
                {item.otherUser.name || 'Anonymous'}
              </Text>
              <Text style={styles.conversationTime}>{lastMessageTime}</Text>
            </View>

            <View style={styles.conversationFooter}>
              <Text
                style={[
                  styles.lastMessage,
                  item.unreadCount > 0 && styles.unreadMessage,
                ]}
                numberOfLines={1}
              >
                {item.lastMessage
                  ? `${isOwnMessage ? 'You: ' : ''}${item.lastMessage.content}`
                  : 'Start a conversation'}
              </Text>

              {item.unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadCount}>
                    {item.unreadCount > 99 ? '99+' : item.unreadCount}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoadingConversations && conversations.length === 0) {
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
        <View style={styles.headerLeft}>
          <MessageCircle
            size={24}
            color={Colors.primary[500]}
            fill={Colors.primary[500]}
          />
          <Text style={styles.headerTitle}>Messages</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Input
          placeholder="Search conversations..."
          leftIcon={<Search size={20} color={Colors.neutral[400]} />}
          style={styles.searchInput}
        />
      </View>

      {conversations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <LinearGradient
            colors={Colors.gradients.accent}
            style={styles.emptyIcon}
          >
            <MessageCircle size={40} color={Colors.white} />
          </LinearGradient>
          <Text style={styles.emptyTitle}>No Messages Yet</Text>
          <Text style={styles.emptyText}>
            Match with skill partners to start chatting and schedule learning sessions!
          </Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshControl={
            <RefreshControl
              refreshing={isLoadingConversations}
              onRefresh={handleRefresh}
              colors={[Colors.primary[500]]}
              tintColor={Colors.primary[500]}
            />
          }
        />
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  searchInput: {
    marginBottom: 0,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  conversationContent: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  conversationName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[900],
    flex: 1,
    marginRight: 8,
  },
  conversationTime: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
  },
  conversationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    flex: 1,
    marginRight: 8,
  },
  unreadMessage: {
    color: Colors.neutral[800],
    fontWeight: Typography.fontWeight.medium,
  },
  unreadBadge: {
    backgroundColor: Colors.primary[500],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  unreadCount: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.neutral[200],
    marginLeft: 70,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[800],
    marginBottom: 8,
  },
  emptyText: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[600],
    textAlign: 'center',
  },
});
