import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import {
  MapPin,
  X,
  Heart,
  RotateCcw,
  SlidersHorizontal,
  Globe,
  Crosshair,
  Search,
  Filter,
  ChevronDown,
} from 'lucide-react-native';
import { useAuthStore, useLocationStore } from '../../src/stores';
import { apiService } from '../../src/services';
import {
  Avatar,
  Badge,
  MatchBadge,
  GlassmorphicCard,
  Button,
} from '../../src/components/ui';
import { Colors, Typography, APP_CONFIG } from '../../src/constants';
import { UserWithDistance, Skill } from '../../src/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

type LocationMode = 'nearby' | 'global' | 'city';
type SortBy = 'distance' | 'matchScore' | 'recent';

export default function DiscoverScreen() {
  const { user } = useAuthStore();
  const { latitude, longitude, getCurrentLocation, radius: savedRadius, setRadius } = useLocationStore();

  const [users, setUsers] = useState<UserWithDistance[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [locationMode, setLocationMode] = useState<LocationMode>('nearby');
  const [filterRadius, setFilterRadius] = useState(50);
  const [citySearch, setCitySearch] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [skillType, setSkillType] = useState<'teach' | 'learn' | 'both'>('both');
  const [sortBy, setSortBy] = useState<SortBy>('matchScore');
  const [skillCategories, setSkillCategories] = useState<string[]>([]);
  
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);

  // Animation values
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const cardRotate = useSharedValue(0);
  const likeOpacity = useSharedValue(0);
  const nopeOpacity = useSharedValue(0);

  const currentUser = users[currentIndex];
  const nextUser = users[currentIndex + 1];

  // Load initial data
  useEffect(() => {
    const initialize = async () => {
      await getCurrentLocation();
      await loadSkills();
      await loadUsers();
    };
    initialize();
  }, []);

  const loadSkills = async () => {
    try {
      const result = await apiService.getSkills();
      setAllSkills(result.skills);
      setSkillCategories([...new Set(result.skills.map(s => s.category))]);
    } catch (error) {
      console.error('Load skills error:', error);
    }
  };

  const loadUsers = async (append = false) => {
    if (!append) {
      setIsLoading(true);
      setPage(1);
    } else {
      setIsLoadingMore(true);
    }

    try {
      const result = await apiService.discoverUsers({
        latitude: locationMode === 'nearby' ? latitude || undefined : undefined,
        longitude: locationMode === 'nearby' ? longitude || undefined : undefined,
        radius: locationMode === 'nearby' ? filterRadius : undefined,
        page: append ? page + 1 : 1,
        limit: 20,
        locationMode,
        city: locationMode === 'city' ? citySearch : undefined,
        skills: selectedSkills.length > 0 ? selectedSkills : undefined,
        skillType,
        sortBy,
      });

      const newUsers = result.users || [];
      
      if (append) {
        setUsers(prev => [...prev, ...newUsers]);
        setPage(prev => prev + 1);
      } else {
        setUsers(newUsers);
        setCurrentIndex(0);
      }
      
      setHasMore(result.pagination.hasMore);
      setTotal(result.pagination.total);
    } catch (error) {
      console.error('Load users error:', error);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  const applyFilters = () => {
    setShowFilters(false);
    loadUsers();
  };

  const clearFilters = () => {
    setLocationMode('nearby');
    setFilterRadius(50);
    setCitySearch('');
    setSelectedSkills([]);
    setSkillType('both');
    setSortBy('matchScore');
    loadUsers();
  };

  const toggleSkill = (skillName: string) => {
    setSelectedSkills(prev =>
      prev.includes(skillName)
        ? prev.filter(s => s !== skillName)
        : [...prev, skillName]
    );
  };

  const handleSwipeComplete = useCallback(
    async (direction: 'left' | 'right') => {
      if (!currentUser) return;

      if (direction === 'right') {
        try {
          const result = await apiService.likeUser(currentUser.id);
          if (result.match?.isMutual) {
            Alert.alert(
              "It's a Match! 🎉",
              `You and ${currentUser.name} both want to exchange skills!`,
              [{ text: 'Start Chatting', onPress: () => {} }]
            );
          }
        } catch (error) {
          console.error('Like error:', error);
        }
      }

      setCurrentIndex(prev => prev + 1);

      translateX.value = 0;
      translateY.value = 0;
      cardRotate.value = 0;
      likeOpacity.value = 0;
      nopeOpacity.value = 0;

      if (currentIndex >= users.length - 3 && hasMore && !isLoadingMore) {
        loadUsers(true);
      }
    },
    [currentUser, currentIndex, users.length, hasMore, isLoadingMore, translateX, translateY, cardRotate, likeOpacity, nopeOpacity]
  );

  const animateSwipe = (direction: 'left' | 'right') => {
    const targetX = direction === 'right' ? SCREEN_WIDTH * 1.5 : -SCREEN_WIDTH * 1.5;

    translateX.value = withTiming(targetX, { duration: 300 }, () => {
      runOnJS(handleSwipeComplete)(direction);
    });

    cardRotate.value = withTiming(direction === 'right' ? 20 : -20, {
      duration: 300,
    });
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY * 0.5;
      cardRotate.value = interpolate(
        event.translationX,
        [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
        [-15, 0, 15],
        Extrapolation.CLAMP
      );

      likeOpacity.value = interpolate(
        event.translationX,
        [0, SWIPE_THRESHOLD],
        [0, 1],
        Extrapolation.CLAMP
      );
      nopeOpacity.value = interpolate(
        event.translationX,
        [-SWIPE_THRESHOLD, 0],
        [1, 0],
        Extrapolation.CLAMP
      );
    })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        animateSwipe('right');
      } else if (event.translationX < -SWIPE_THRESHOLD) {
        animateSwipe('left');
      } else {
        translateX.value = withSpring(0, { damping: 15 });
        translateY.value = withSpring(0, { damping: 15 });
        cardRotate.value = withSpring(0, { damping: 15 });
        likeOpacity.value = withTiming(0);
        nopeOpacity.value = withTiming(0);
      }
    });

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${cardRotate.value}deg` },
    ],
  }));

  const likeAnimatedStyle = useAnimatedStyle(() => ({
    opacity: likeOpacity.value,
  }));

  const nopeAnimatedStyle = useAnimatedStyle(() => ({
    opacity: nopeOpacity.value,
  }));

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary[500]} />
          <Text style={styles.loadingText}>Finding skill partners...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!currentUser) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyTitle}>No More Profiles</Text>
          <Text style={styles.emptyText}>
            We've run out of skill partners. Try adjusting your filters!
          </Text>
          <View style={styles.emptyButtonRow}>
            <Button
              title="Refresh"
              onPress={() => loadUsers()}
              icon={<RotateCcw size={18} color={Colors.white} />}
              gradient
              style={styles.refreshButton}
            />
            <Button
              title="Filters"
              onPress={() => setShowFilters(true)}
              variant="outline"
              icon={<Filter size={18} color={Colors.primary[500]} />}
              style={styles.refreshButton}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image source={require('../../assets/seekho.png')} style={styles.headerLogo} resizeMode="contain" />
          <Text style={styles.headerTitle}>Discover</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.resultCount}>{total} users</Text>
          <Button
            title=""
            variant="ghost"
            size="sm"
            icon={<SlidersHorizontal size={22} color={Colors.neutral[600]} />}
            onPress={() => setShowFilters(true)}
          />
        </View>
      </View>

      {/* Cards Stack */}
      <View style={styles.cardsContainer}>
        {nextUser && (
          <View style={[styles.card, styles.nextCard]}>
            <SwipeCard user={nextUser} />
          </View>
        )}

        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.card, cardAnimatedStyle]}>
            <SwipeCard user={currentUser} />

            <Animated.View style={[styles.overlay, styles.likeOverlay, likeAnimatedStyle]}>
              <Text style={styles.overlayText}>LIKE</Text>
            </Animated.View>

            <Animated.View style={[styles.overlay, styles.nopeOverlay, nopeAnimatedStyle]}>
              <Text style={[styles.overlayText, styles.nopeText]}>NOPE</Text>
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <ActionButton
          icon={<X size={28} color={Colors.error} />}
          onPress={() => animateSwipe('left')}
          color={Colors.error}
        />
        <ActionButton
          icon={<RotateCcw size={24} color={Colors.warning} />}
          onPress={() => {
            if (currentIndex > 0) {
              setCurrentIndex(prev => prev - 1);
            }
          }}
          color={Colors.warning}
          size="small"
        />
        <ActionButton
          icon={<Heart size={28} color={Colors.success} fill={Colors.success} />}
          onPress={() => animateSwipe('right')}
          color={Colors.success}
        />
      </View>

      {/* Filters Modal */}
      <Modal visible={showFilters} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Discover Filters</Text>
            <Button
              title="Done"
              variant="ghost"
              size="sm"
              onPress={applyFilters}
            />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Location Mode */}
            <GlassmorphicCard style={styles.filterCard}>
              <Text style={styles.filterLabel}>Location</Text>
              <View style={styles.locationTabs}>
                <TouchableOpacity
                  style={[styles.locationTab, locationMode === 'nearby' && styles.locationTabActive]}
                  onPress={() => setLocationMode('nearby')}
                >
                  <Crosshair size={18} color={locationMode === 'nearby' ? Colors.white : Colors.neutral[600]} />
                  <Text style={[styles.locationTabText, locationMode === 'nearby' && styles.locationTabTextActive]}>
                    Near Me
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.locationTab, locationMode === 'global' && styles.locationTabActive]}
                  onPress={() => setLocationMode('global')}
                >
                  <Globe size={18} color={locationMode === 'global' ? Colors.white : Colors.neutral[600]} />
                  <Text style={[styles.locationTabText, locationMode === 'global' && styles.locationTabTextActive]}>
                    Global
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.locationTab, locationMode === 'city' && styles.locationTabActive]}
                  onPress={() => setLocationMode('city')}
                >
                  <MapPin size={18} color={locationMode === 'city' ? Colors.white : Colors.neutral[600]} />
                  <Text style={[styles.locationTabText, locationMode === 'city' && styles.locationTabTextActive]}>
                    City
                  </Text>
                </TouchableOpacity>
              </View>

              {locationMode === 'nearby' && (
                <View style={styles.radiusContainer}>
                  <Text style={styles.filterSubLabel}>Search Radius</Text>
                  <View style={styles.radiusOptions}>
                    {[25, 50, 100, 200].map(r => (
                      <TouchableOpacity
                        key={r}
                        style={[styles.radiusButton, filterRadius === r && styles.radiusButtonActive]}
                        onPress={() => setFilterRadius(r)}
                      >
                        <Text style={[styles.radiusButtonText, filterRadius === r && styles.radiusButtonTextActive]}>
                          {r}km
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {locationMode === 'city' && (
                <View style={styles.citySearchContainer}>
                  <Search size={18} color={Colors.neutral[500]} />
                  <TextInput
                    style={styles.cityInput}
                    value={citySearch}
                    onChangeText={setCitySearch}
                    placeholder="Enter city name..."
                    placeholderTextColor={Colors.neutral[400]}
                  />
                </View>
              )}
            </GlassmorphicCard>

            {/* Skill Filters */}
            <GlassmorphicCard style={styles.filterCard}>
              <Text style={styles.filterLabel}>Skills</Text>
              
              <View style={styles.skillTypeTabs}>
                {(['teach', 'learn', 'both'] as const).map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.skillTypeTab, skillType === type && styles.skillTypeTabActive]}
                    onPress={() => setSkillType(type)}
                  >
                    <Text style={[styles.skillTypeTabText, skillType === type && styles.skillTypeTabTextActive]}>
                      {type === 'teach' ? 'Can Teach' : type === 'learn' ? 'Wants to Learn' : 'Both'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.skillsList}>
                {skillCategories.map(category => {
                  const categorySkills = allSkills.filter(s => s.category === category);
                  if (categorySkills.length === 0) return null;
                  
                  return (
                    <View key={category} style={styles.skillCategory}>
                      <Text style={styles.skillCategoryTitle}>{category}</Text>
                      <View style={styles.skillChips}>
                        {categorySkills.map(skill => (
                          <TouchableOpacity
                            key={skill.id}
                            style={[
                              styles.skillChip,
                              selectedSkills.includes(skill.name) && styles.skillChipSelected,
                            ]}
                            onPress={() => toggleSkill(skill.name)}
                          >
                            <Text
                              style={[
                                styles.skillChipText,
                                selectedSkills.includes(skill.name) && styles.skillChipTextSelected,
                              ]}
                            >
                              {skill.name}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>

              {selectedSkills.length > 0 && (
                <TouchableOpacity style={styles.clearSkillsButton} onPress={() => setSelectedSkills([])}>
                  <Text style={styles.clearSkillsText}>Clear {selectedSkills.length} selected</Text>
                </TouchableOpacity>
              )}
            </GlassmorphicCard>

            {/* Sort */}
            <GlassmorphicCard style={styles.filterCard}>
              <Text style={styles.filterLabel}>Sort By</Text>
              <View style={styles.sortOptions}>
                {(['distance', 'matchScore', 'recent'] as SortBy[]).map(sort => (
                  <TouchableOpacity
                    key={sort}
                    style={[styles.sortButton, sortBy === sort && styles.sortButtonActive]}
                    onPress={() => setSortBy(sort)}
                  >
                    <Text style={[styles.sortButtonText, sortBy === sort && styles.sortButtonTextActive]}>
                      {sort === 'distance' ? 'Distance' : sort === 'matchScore' ? 'Match %' : 'Recent'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </GlassmorphicCard>

            {/* Clear All */}
            <Button
              title="Clear All Filters"
              variant="outline"
              onPress={clearFilters}
              style={styles.clearAllButton}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

// Swipe Card Component
function SwipeCard({ user }: { user: UserWithDistance }) {
  return (
    <LinearGradient
      colors={[Colors.white, Colors.neutral[50]]}
      style={styles.cardInner}
    >
      <View style={styles.avatarSection}>
        <Avatar
          uri={user.avatar}
          name={user.name}
          size="2xl"
          borderGradient
        />
        <MatchBadge percentage={user.matchScore} style={styles.matchBadge} />
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.userName}>{user.name || 'Anonymous'}</Text>

        {user.city && (
          <View style={styles.locationRow}>
            <MapPin size={14} color={Colors.neutral[500]} />
            <Text style={styles.locationText}>
              {user.city}
              {user.distance && user.distance > 0 && ` • ${user.distance}km away`}
            </Text>
          </View>
        )}

        {user.bio && (
          <Text style={styles.bio} numberOfLines={2}>
            {user.bio}
          </Text>
        )}

        <View style={styles.skillsSection}>
          {user.teachSkills && user.teachSkills.length > 0 && (
            <View style={styles.skillGroup}>
              <Text style={styles.skillGroupTitle}>Can Teach</Text>
              <View style={styles.skillBadges}>
                {user.teachSkills.slice(0, 3).map((ts) => (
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

          {user.learnSkills && user.learnSkills.length > 0 && (
            <View style={styles.skillGroup}>
              <Text style={styles.skillGroupTitle}>Wants to Learn</Text>
              <View style={styles.skillBadges}>
                {user.learnSkills.slice(0, 3).map((ls) => (
                  <Badge
                    key={ls.id}
                    label={ls.skill.name}
                    variant="secondary"
                    size="sm"
                  />
                ))}
              </View>
            </View>
          )}
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{user.karmaPoints}</Text>
            <Text style={styles.statLabel}>Karma</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{user.sessionsCompleted}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{user.dayStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

// Action Button Component
function ActionButton({
  icon,
  onPress,
  color,
  size = 'normal',
}: {
  icon: React.ReactNode;
  onPress: () => void;
  color: string;
  size?: 'small' | 'normal';
}) {
  const buttonSize = size === 'small' ? 50 : 64;

  return (
    <Animated.View>
      <Button
        title=""
        variant="outline"
        onPress={onPress}
        icon={icon}
        style={[
          styles.actionButton,
          {
            width: buttonSize,
            height: buttonSize,
            borderRadius: buttonSize / 2,
            borderColor: color + '40',
          },
        ]}
      />
    </Animated.View>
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
  loadingText: {
    marginTop: 16,
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[600],
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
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
  emptyButtonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  refreshButton: {
    minWidth: 120,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerLogo: {
    width: 32,
    height: 32,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultCount: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
  },
  cardsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'absolute',
    width: SCREEN_WIDTH - 32,
    height: SCREEN_HEIGHT * 0.6,
  },
  nextCard: {
    transform: [{ scale: 0.95 }, { translateY: 10 }],
    opacity: 0.8,
  },
  cardInner: {
    flex: 1,
    borderRadius: 24,
    padding: 20,
    borderWidth: 3,
    borderColor: Colors.neutral[200],
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  matchBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  infoSection: {
    flex: 1,
  },
  userName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  locationText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
  },
  bio: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
    marginBottom: 12,
    lineHeight: 20,
  },
  skillsSection: {
    gap: 12,
    marginBottom: 12,
  },
  skillGroup: {
    gap: 6,
  },
  skillGroupTitle: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[500],
  },
  skillBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[200],
    marginTop: 'auto',
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    paddingVertical: 20,
  },
  actionButton: {
    backgroundColor: Colors.white,
  },
  overlay: {
    position: 'absolute',
    top: 40,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 4,
  },
  likeOverlay: {
    left: 40,
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  nopeOverlay: {
    right: 40,
    backgroundColor: Colors.error,
    borderColor: Colors.error,
  },
  overlayText: {
    fontSize: 32,
    fontWeight: Typography.fontWeight.black,
    color: Colors.white,
  },
  nopeText: {
    color: Colors.white,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  modalTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  filterCard: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[800],
    marginBottom: 12,
  },
  filterSubLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
    marginBottom: 8,
  },
  locationTabs: {
    flexDirection: 'row',
    gap: 8,
  },
  locationTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.neutral[100],
  },
  locationTabActive: {
    backgroundColor: Colors.primary[500],
  },
  locationTabText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[600],
  },
  locationTabTextActive: {
    color: Colors.white,
  },
  radiusContainer: {
    marginTop: 16,
  },
  radiusOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  radiusButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
  },
  radiusButtonActive: {
    backgroundColor: Colors.primary[500],
  },
  radiusButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
  },
  radiusButtonTextActive: {
    color: Colors.white,
  },
  citySearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  cityInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[900],
  },
  skillTypeTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  skillTypeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
  },
  skillTypeTabActive: {
    backgroundColor: Colors.secondary[500],
  },
  skillTypeTabText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[600],
  },
  skillTypeTabTextActive: {
    color: Colors.white,
  },
  skillsList: {
    gap: 12,
  },
  skillCategory: {},
  skillCategoryTitle: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[500],
    marginBottom: 6,
  },
  skillChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.neutral[100],
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  skillChipSelected: {
    backgroundColor: Colors.primary[500],
    borderColor: Colors.primary[500],
  },
  skillChipText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
  },
  skillChipTextSelected: {
    color: Colors.white,
  },
  clearSkillsButton: {
    marginTop: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  clearSkillsText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[500],
    fontWeight: Typography.fontWeight.medium,
  },
  sortOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
  },
  sortButtonActive: {
    backgroundColor: Colors.primary[500],
  },
  sortButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[600],
  },
  sortButtonTextActive: {
    color: Colors.white,
  },
  clearAllButton: {
    marginTop: 8,
    marginBottom: 32,
  },
});
