import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ChevronLeft,
  Gift,
  Sparkles,
  Coins,
  ArrowRight,
  Check,
} from 'lucide-react-native';
import { useAuthStore } from '../../src/stores';
import { apiService } from '../../src/services';
import { Button, GlassmorphicCard } from '../../src/components/ui';
import { Colors, Typography } from '../../src/constants';
import { Reward } from '../../src/types';

export default function RewardsScreen() {
  const { user } = useAuthStore();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  useEffect(() => {
    loadRewards();
  }, []);

  const loadRewards = async () => {
    setIsLoading(true);
    try {
      const result = await apiService.getRewards();
      setRewards(result.rewards);
    } catch (error) {
      console.error('Error loading rewards:', error);
      // Demo rewards
      setRewards([
        { id: '1', name: 'Profile Badge', description: 'Show off your achievements', cost: 50, icon: '🏆', available: true },
        { id: '2', name: 'Priority Matching', description: 'Get matched first for 7 days', cost: 100, icon: '⚡', available: true },
        { id: '3', name: 'Custom Theme', description: 'Personalize your app theme', cost: 150, icon: '🎨', available: true },
        { id: '4', name: 'Video Call Backgrounds', description: 'Fun backgrounds for calls', cost: 75, icon: '🌅', available: true },
        { id: '5', name: 'Extra Streak Shield', description: 'Protect your streak once', cost: 200, icon: '🛡️', available: false },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimReward = async (reward: Reward) => {
    if (!user || (user.karmaPoints || 0) < reward.cost) {
      Alert.alert('Insufficient Karma', `You need ${reward.cost - (user?.karmaPoints || 0)} more karma points`);
      return;
    }

    setClaimingId(reward.id);
    try {
      await apiService.claimReward(reward.id);
      Alert.alert('Success!', `You've claimed: ${reward.name}`);
      loadRewards(); // Refresh to update availability
    } catch (error) {
      Alert.alert('Error', 'Failed to claim reward');
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={24} color={Colors.neutral[800]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Rewards</Text>
          <View style={styles.karmaDisplay}>
            <Sparkles size={18} color={Colors.warning} />
            <Text style={styles.karmaText}>{user?.karmaPoints || 0}</Text>
          </View>
        </View>

        {/* Karma Banner */}
        <GlassmorphicCard style={styles.karmaBanner}>
          <View style={styles.karmaContent}>
            <View style={styles.karmaIcon}>
              <Coins size={32} color={Colors.white} />
            </View>
            <View>
              <Text style={styles.karmaTitle}>Your Karma Points</Text>
              <Text style={styles.karmaValue}>{user?.karmaPoints || 0}</Text>
            </View>
          </View>
          <Text style={styles.karmaSubtitle}>
            Earn karma by teaching and completing sessions!
          </Text>
        </GlassmorphicCard>

        {/* Rewards Grid */}
        <Text style={styles.sectionTitle}>Available Rewards</Text>
        
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading rewards...</Text>
          </View>
        ) : (
          <View style={styles.rewardsGrid}>
            {rewards.map(reward => (
              <GlassmorphicCard
                key={reward.id}
                style={[
                  styles.rewardCard,
                  !reward.available && styles.rewardCardLocked,
                ]}
              >
                <View style={styles.rewardIcon}>
                  <Text style={styles.rewardEmoji}>{reward.icon}</Text>
                </View>
                <Text style={styles.rewardName}>{reward.name}</Text>
                <Text style={styles.rewardDescription}>{reward.description}</Text>
                <View style={styles.rewardFooter}>
                  <View style={styles.rewardCost}>
                    <Sparkles size={14} color={Colors.warning} />
                    <Text style={styles.rewardCostText}>{reward.cost}</Text>
                  </View>
                  {reward.available ? (
                    <TouchableOpacity
                      style={styles.claimButton}
                      onPress={() => handleClaimReward(reward)}
                      disabled={claimingId === reward.id || (user?.karmaPoints || 0) < reward.cost}
                    >
                      {claimingId === reward.id ? (
                        <Text style={styles.claimButtonText}>Claiming...</Text>
                      ) : (
                        <Text style={styles.claimButtonText}>
                          {(user?.karmaPoints || 0) < reward.cost ? 'Locked' : 'Claim'}
                        </Text>
                      )}
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.lockedBadge}>
                      <Text style={styles.lockedText}>Coming Soon</Text>
                    </View>
                  )}
                </View>
              </GlassmorphicCard>
            ))}
          </View>
        )}

        {/* How to Earn */}
        <GlassmorphicCard style={styles.earnCard}>
          <Text style={styles.earnTitle}>How to Earn Karma</Text>
          <View style={styles.earnList}>
            <View style={styles.earnItem}>
              <View style={styles.earnIcon}>
                <Check size={16} color={Colors.success} />
              </View>
              <Text style={styles.earnText}>Complete a session: +10 karma</Text>
            </View>
            <View style={styles.earnItem}>
              <View style={styles.earnIcon}>
                <Check size={16} color={Colors.success} />
              </View>
              <Text style={styles.earnText}>Maintain a streak: +5 karma/day</Text>
            </View>
            <View style={styles.earnItem}>
              <View style={styles.earnIcon}>
                <Check size={16} color={Colors.success} />
              </View>
              <Text style={styles.earnText}>Get a 5-star rating: +5 karma</Text>
            </View>
            <View style={styles.earnItem}>
              <View style={styles.earnIcon}>
                <Check size={16} color={Colors.success} />
              </View>
              <Text style={styles.earnText}>Refer a friend: +50 karma</Text>
            </View>
          </View>
        </GlassmorphicCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  karmaDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.warning + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  karmaText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.warning,
  },
  karmaBanner: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: Colors.primary[500],
  },
  karmaContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 12,
  },
  karmaIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  karmaTitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.white + '80',
    marginBottom: 4,
  },
  karmaValue: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  karmaSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.white + '80',
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[500],
  },
  rewardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    gap: 12,
  },
  rewardCard: {
    width: '47%',
    padding: 16,
    alignItems: 'center',
  },
  rewardCardLocked: {
    opacity: 0.6,
  },
  rewardIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  rewardEmoji: {
    fontSize: 32,
  },
  rewardName: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    textAlign: 'center',
    marginBottom: 4,
  },
  rewardDescription: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
    textAlign: 'center',
    marginBottom: 12,
  },
  rewardFooter: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rewardCost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rewardCostText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.warning,
  },
  claimButton: {
    backgroundColor: Colors.primary[500],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  claimButtonText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.white,
  },
  lockedBadge: {
    backgroundColor: Colors.neutral[200],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  lockedText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[500],
  },
  earnCard: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  earnTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    marginBottom: 16,
  },
  earnList: {
    gap: 12,
  },
  earnItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  earnIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.success + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  earnText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[700],
  },
});
