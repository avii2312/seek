import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  Sparkles,
  ArrowRight,
  X,
  Check,
} from 'lucide-react-native';
import { format, isPast, isFuture } from 'date-fns';
import { apiService } from '../../src/services';
import { useAuthStore } from '../../src/stores';
import {
  Avatar,
  Badge,
  StatusBadge,
  GlassmorphicCard,
  Button,
} from '../../src/components/ui';
import { Colors, Typography } from '../../src/constants';
import { Session } from '../../src/types';
import SessionReviewModal from '../../src/components/shared/SessionReviewModal';

export default function SessionsScreen() {
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const loadSessions = useCallback(async () => {
    try {
      const result = await apiService.getSessions();
      setSessions(result.sessions);
    } catch (error) {
      console.error('Load sessions error:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadSessions();
  };

  const handleJoinMeet = async (session: Session) => {
    if (session.meetLink) {
      await WebBrowser.openBrowserAsync(session.meetLink);
    } else {
      // Create meet link
      try {
        const result = await apiService.createMeetLink(session.id);
        await WebBrowser.openBrowserAsync(result.meetLink);
        // Refresh to get updated session
        loadSessions();
      } catch (error) {
        Alert.alert('Error', 'Failed to create video call link');
      }
    }
  };

  const handleCancelSession = (session: Session) => {
    Alert.alert(
      'Cancel Session',
      'Are you sure you want to cancel this session?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.updateSession(session.id, { status: 'CANCELLED' as any });
              loadSessions();
              Alert.alert('Session Cancelled', 'The session has been cancelled.');
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel session');
            }
          },
        },
      ]
    );
  };

  const handleCompleteSession = (session: Session) => {
    Alert.alert(
      'Complete Session',
      'Mark this session as completed?',
      [
        { text: 'Not Yet', style: 'cancel' },
        {
          text: 'Yes, Complete',
          onPress: async () => {
            try {
              await apiService.updateSession(session.id, { 
                status: 'COMPLETED' as any,
                karmaEarned: session.duration // 1 karma point per minute
              });
              // Show review modal
              setSelectedSession(session);
              setShowReviewModal(true);
              loadSessions();
            } catch (error) {
              Alert.alert('Error', 'Failed to complete session');
            }
          },
        },
      ]
    );
  };

  const handleLeaveReview = (session: Session) => {
    setSelectedSession(session);
    setShowReviewModal(true);
  };

  const filteredSessions = sessions.filter((session) => {
    if (filter === 'upcoming') {
      return session.status === 'scheduled' && isFuture(new Date(session.date));
    }
    if (filter === 'completed') {
      return session.status === 'completed';
    }
    return true;
  });

  const renderSession = ({ item }: { item: Session }) => {
    const isTeacher = item.teacherId === user?.id;
    const partner = isTeacher ? item.learner : item.teacher;
    const isUpcoming = item.status === 'scheduled' && isFuture(new Date(item.date));

    return (
      <GlassmorphicCard
        borderGradient={
          item.status === 'completed'
            ? Colors.gradients.forest
            : item.status === 'scheduled'
            ? Colors.gradients.primary
            : undefined
        }
        style={styles.sessionCard}
      >
        {/* Header */}
        <View style={styles.cardHeader}>
          <Avatar
            uri={partner?.avatar}
            name={partner?.name}
            size="md"
            showOnlineStatus
            isOnline={partner?.isOnline}
          />
          <View style={styles.cardHeaderInfo}>
            <Text style={styles.partnerName}>{partner?.name || 'Anonymous'}</Text>
            <StatusBadge status={item.status} />
          </View>
          {item.karmaEarned > 0 && (
            <View style={styles.karmaEarned}>
              <Sparkles size={14} color={Colors.warning} />
              <Text style={styles.karmaText}>+{item.karmaEarned}</Text>
            </View>
          )}
        </View>

        {/* Skills Exchange */}
        <View style={styles.skillsExchange}>
          <View style={styles.skillBox}>
            <Text style={styles.skillLabel}>
              {isTeacher ? 'You taught' : 'You learned'}
            </Text>
            <Badge
              label={isTeacher ? item.skillTaught : item.skillLearned}
              variant={isTeacher ? 'primary' : 'secondary'}
              size="md"
            />
          </View>
          <ArrowRight size={20} color={Colors.neutral[400]} />
          <View style={styles.skillBox}>
            <Text style={styles.skillLabel}>
              {isTeacher ? 'They learned' : 'They taught'}
            </Text>
            <Badge
              label={isTeacher ? item.skillLearned : item.skillTaught}
              variant={isTeacher ? 'secondary' : 'primary'}
              size="md"
            />
          </View>
        </View>

        {/* Date & Time */}
        <View style={styles.sessionMeta}>
          <View style={styles.metaItem}>
            <Calendar size={14} color={Colors.neutral[500]} />
            <Text style={styles.metaText}>
              {format(new Date(item.date), 'MMM d, yyyy')}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Clock size={14} color={Colors.neutral[500]} />
            <Text style={styles.metaText}>
              {format(new Date(item.date), 'HH:mm')} • {item.duration} min
            </Text>
          </View>
        </View>

        {/* Actions */}
        {isUpcoming && (
          <View style={styles.cardActions}>
            <Button
              title="Join Video Call"
              gradient
              gradientColors={Colors.gradients.accent}
              icon={<Video size={16} color={Colors.white} />}
              onPress={() => handleJoinMeet(item)}
              fullWidth
            />
            <View style={styles.sessionActionsRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => handleCancelSession(item)}
              >
                <X size={16} color={Colors.error} />
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.completeButton}
                onPress={() => handleCompleteSession(item)}
              >
                <Check size={16} color={Colors.success} />
                <Text style={styles.completeButtonText}>Complete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Completed session actions - leave review */}
        {item.status === 'completed' && (
          <View style={styles.cardActions}>
            <Button
              title="Leave Review"
              variant="outline"
              icon={<Sparkles size={16} color={Colors.primary[500]} />}
              onPress={() => handleLeaveReview(item)}
              fullWidth
            />
          </View>
        )}
      </GlassmorphicCard>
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
        <View style={styles.headerLeft}>
          <Calendar size={24} color={Colors.primary[500]} />
          <Text style={styles.headerTitle}>Sessions</Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        {(['all', 'upcoming', 'completed'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === f && styles.filterTabTextActive,
              ]}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredSessions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <LinearGradient
            colors={Colors.gradients.primary}
            style={styles.emptyIcon}
          >
            <Calendar size={40} color={Colors.white} />
          </LinearGradient>
          <Text style={styles.emptyTitle}>No Sessions</Text>
          <Text style={styles.emptyText}>
            {filter === 'upcoming'
              ? 'You have no upcoming sessions scheduled.'
              : filter === 'completed'
              ? "You haven't completed any sessions yet."
              : 'Schedule sessions with your matches to start learning!'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredSessions}
          renderItem={renderSession}
          keyExtractor={(item) => item.id}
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

      <SessionReviewModal
        visible={showReviewModal}
        onClose={() => {
          setShowReviewModal(false);
          setSelectedSession(null);
        }}
        session={selectedSession}
        onReviewSubmitted={loadSessions}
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
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: Colors.neutral[100],
  },
  filterTabActive: {
    backgroundColor: Colors.primary[500],
  },
  filterTabText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[600],
  },
  filterTabTextActive: {
    color: Colors.white,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  sessionCard: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  cardHeaderInfo: {
    flex: 1,
    gap: 4,
  },
  partnerName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[900],
  },
  karmaEarned: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.warning + '20',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  karmaText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.warning,
  },
  skillsExchange: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  skillBox: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  skillLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
  },
  sessionMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
  },
  cardActions: {
    marginTop: 4,
  },
  sessionActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.error + '15',
    borderWidth: 1,
    borderColor: Colors.error + '30',
  },
  cancelButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.error,
  },
  completeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.success + '15',
    borderWidth: 1,
    borderColor: Colors.success + '30',
  },
  completeButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.success,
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
