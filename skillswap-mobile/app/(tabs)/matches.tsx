import { useEffect, useState, useCallback } from 'react';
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
import {
  Heart,
  MessageCircle,
  Video,
  MapPin,
  Calendar,
} from 'lucide-react-native';
import { apiService } from '../../src/services';
import { useChatStore } from '../../src/stores';
import {
  Avatar,
  Badge,
  MatchBadge,
  GlassmorphicCard,
  Button,
} from '../../src/components/ui';
import { Colors, Typography } from '../../src/constants';
import { User } from '../../src/types';
import SessionBookingModal from '../../src/components/shared/SessionBookingModal';

interface MatchedUser {
  user: User;
  matchScore: number;
}

export default function MatchesScreen() {
  const [matches, setMatches] = useState<MatchedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<User | null>(null);

  const { createConversation } = useChatStore();

  const loadMatches = useCallback(async () => {
    try {
      const result = await apiService.getMatches();
      setMatches(result.matches);
    } catch (error) {
      console.error('Load matches error:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadMatches();
  };

  const handleStartChat = async (user: User) => {
    try {
      const conversation = await createConversation(user.id);
      router.push(`/(tabs)/chat/${conversation.id}`);
    } catch (error) {
      console.error('Start chat error:', error);
    }
  };

  const handleVideoCall = (user: User) => {
    // TODO: Implement video call
    router.push(`/(tabs)/chat/${user.id}`);
  };

  const handleScheduleSession = (user: User) => {
    setSelectedMatch(user);
    setShowBookingModal(true);
  };

  const handleSessionCreated = () => {
    setShowBookingModal(false);
    setSelectedMatch(null);
    router.push('/(tabs)/sessions');
  };

  const renderMatchCard = ({ item }: { item: MatchedUser }) => (
    <GlassmorphicCard
      borderGradient={Colors.gradients.sunset}
      style={styles.matchCard}
    >
      <View style={styles.cardHeader}>
        <Avatar
          uri={item.user.avatar}
          name={item.user.name}
          size="lg"
          showOnlineStatus
          isOnline={item.user.isOnline}
          borderGradient
        />
        <View style={styles.cardInfo}>
          <Text style={styles.userName}>{item.user.name || 'Anonymous'}</Text>
          {item.user.city && (
            <View style={styles.locationRow}>
              <MapPin size={12} color={Colors.neutral[500]} />
              <Text style={styles.locationText}>{item.user.city}</Text>
            </View>
          )}
          <MatchBadge percentage={item.matchScore} size="sm" />
        </View>
      </View>

      {/* Skills Preview */}
      <View style={styles.skillsPreview}>
        {item.user.teachSkills && item.user.teachSkills.length > 0 && (
          <View style={styles.skillRow}>
            <Text style={styles.skillLabel}>Teaches:</Text>
            <View style={styles.skillBadges}>
              {item.user.teachSkills.slice(0, 2).map((ts) => (
                <Badge
                  key={ts.id}
                  label={ts.skill.name}
                  variant="primary"
                  size="sm"
                />
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.cardActions}>
        <Button
          title="Message"
          variant="outline"
          size="sm"
          icon={<MessageCircle size={16} color={Colors.primary[500]} />}
          onPress={() => handleStartChat(item.user)}
          style={styles.actionButton}
        />
        <Button
          title="Schedule"
          size="sm"
          gradient
          gradientColors={Colors.gradients.primary}
          icon={<Calendar size={16} color={Colors.white} />}
          onPress={() => handleScheduleSession(item.user)}
          style={styles.actionButton}
        />
      </View>
    </GlassmorphicCard>
  );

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
        <View style={styles.headerLeft}>
          <Heart size={24} color={Colors.primary[500]} fill={Colors.primary[500]} />
          <Text style={styles.headerTitle}>Matches</Text>
        </View>
        <View style={styles.matchCount}>
          <Text style={styles.matchCountText}>{matches.length}</Text>
        </View>
      </View>

      {matches.length === 0 ? (
        <View style={styles.emptyContainer}>
          <LinearGradient
            colors={Colors.gradients.sunset}
            style={styles.emptyIcon}
          >
            <Heart size={40} color={Colors.white} />
          </LinearGradient>
          <Text style={styles.emptyTitle}>No Matches Yet</Text>
          <Text style={styles.emptyText}>
            Keep swiping to find skill partners who want to learn what you can teach!
          </Text>
          <Button
            title="Discover People"
            gradient
            onPress={() => router.push('/(tabs)/discover')}
            style={styles.discoverButton}
          />
        </View>
      ) : (
        <FlatList
          data={matches}
          renderItem={renderMatchCard}
          keyExtractor={(item) => item.user.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[Colors.primary[500]]}
              tintColor={Colors.primary[500]}
            />
          }
        />
      )}

      <SessionBookingModal
        visible={showBookingModal}
        onClose={() => {
          setShowBookingModal(false);
          setSelectedMatch(null);
        }}
        matchUser={selectedMatch}
        onSessionCreated={handleSessionCreated}
      />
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
  matchCount: {
    backgroundColor: Colors.primary[500],
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  matchCountText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  matchCard: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  cardInfo: {
    flex: 1,
    gap: 4,
  },
  userName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
  },
  skillsPreview: {
    marginBottom: 16,
  },
  skillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  skillLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    fontWeight: Typography.fontWeight.medium,
  },
  skillBadges: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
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
    marginBottom: 24,
  },
  discoverButton: {
    paddingHorizontal: 32,
  },
});
