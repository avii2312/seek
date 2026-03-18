import { useState } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import {
  User,
  Settings,
  LogOut,
  MapPin,
  Sparkles,
  Target,
  Flame,
  ChevronRight,
  Edit3,
  Bell,
  Shield,
  HelpCircle,
  Gift,
} from 'lucide-react-native';
import { useAuthStore, useLocationStore } from '../../src/stores';
import {
  Avatar,
  Badge,
  SkillLevelBadge,
  GlassmorphicCard,
  Button,
} from '../../src/components/ui';
import { Colors, Typography } from '../../src/constants';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { city, radius, setRadius } = useLocationStore();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const stats = [
    {
      icon: <Sparkles size={20} color={Colors.warning} />,
      label: 'Karma Points',
      value: user?.karmaPoints || 0,
      color: Colors.warning,
    },
    {
      icon: <Target size={20} color={Colors.success} />,
      label: 'Sessions',
      value: user?.sessionsCompleted || 0,
      color: Colors.success,
    },
    {
      icon: <Flame size={20} color={Colors.error} />,
      label: 'Day Streak',
      value: user?.dayStreak || 0,
      color: Colors.error,
    },
  ];

  const menuItems = [
    {
      icon: <Edit3 size={20} color={Colors.neutral[600]} />,
      label: 'Edit Profile',
      onPress: () => router.push('/(tabs)/edit-profile'),
    },
    {
      icon: <Gift size={20} color={Colors.neutral[600]} />,
      label: 'Rewards',
      onPress: () => router.push('/(tabs)/rewards'),
    },
    {
      icon: <Bell size={20} color={Colors.neutral[600]} />,
      label: 'Notifications',
      onPress: () => router.push('/(tabs)/notifications'),
    },
    {
      icon: <Shield size={20} color={Colors.neutral[600]} />,
      label: 'Privacy & Security',
      onPress: () => router.push('/(tabs)/privacy-security'),
    },
    {
      icon: <HelpCircle size={20} color={Colors.neutral[600]} />,
      label: 'Help & Support',
      onPress: () => router.push('/(tabs)/help-support'),
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <User size={24} color={Colors.primary[500]} />
            <Text style={styles.headerTitle}>Profile</Text>
          </View>
          <TouchableOpacity style={styles.settingsButton}>
            <Settings size={22} color={Colors.neutral[600]} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <GlassmorphicCard
          borderGradient={Colors.gradients.sunset}
          style={styles.profileCard}
        >
          <View style={styles.profileHeader}>
            <Avatar
              uri={user?.avatar}
              name={user?.name}
              size="xl"
              borderGradient
            />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'Anonymous'}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
              {(city || user?.city) && (
                <View style={styles.locationRow}>
                  <MapPin size={14} color={Colors.neutral[500]} />
                  <Text style={styles.locationText}>{city || user?.city}</Text>
                </View>
              )}
            </View>
          </View>

          {user?.bio && (
            <Text style={styles.bio}>{user.bio}</Text>
          )}

          {/* Stats */}
          <View style={styles.statsRow}>
            {stats.map((stat, index) => (
              <View key={index} style={styles.statItem}>
                <View style={[styles.statIcon, { backgroundColor: stat.color + '20' }]}>
                  {stat.icon}
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </GlassmorphicCard>

        {/* Skills Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills You Can Teach</Text>
          <View style={styles.skillsList}>
            {user?.teachSkills && user.teachSkills.length > 0 ? (
              user.teachSkills.map((ts) => (
                <View key={ts.id} style={styles.skillItem}>
                  <Badge label={ts.skill.name} variant="primary" />
                  <SkillLevelBadge level={ts.level as any} />
                </View>
              ))
            ) : (
              <Text style={styles.noSkillsText}>No teaching skills added yet</Text>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills You Want to Learn</Text>
          <View style={styles.skillsList}>
            {user?.learnSkills && user.learnSkills.length > 0 ? (
              user.learnSkills.map((ls) => (
                <View key={ls.id} style={styles.skillItem}>
                  <Badge label={ls.skill.name} variant="secondary" />
                  <SkillLevelBadge level={ls.level as any} />
                </View>
              ))
            ) : (
              <Text style={styles.noSkillsText}>No learning skills added yet</Text>
            )}
          </View>
        </View>

        {/* Location Radius */}
        <GlassmorphicCard style={styles.radiusCard}>
          <View style={styles.radiusHeader}>
            <MapPin size={20} color={Colors.primary[500]} />
            <Text style={styles.radiusTitle}>Discovery Radius</Text>
          </View>
          <Text style={styles.radiusValue}>{radius} km</Text>
          <View style={styles.radiusButtons}>
            {[25, 50, 100, 200].map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setRadius(r)}
                style={[
                  styles.radiusButton,
                  radius === r && styles.radiusButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.radiusButtonText,
                    radius === r && styles.radiusButtonTextActive,
                  ]}
                >
                  {r} km
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassmorphicCard>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
            >
              {item.icon}
              <Text style={styles.menuItemText}>{item.label}</Text>
              <ChevronRight size={20} color={Colors.neutral[400]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <Button
          title="Logout"
          variant="outline"
          icon={<LogOut size={18} color={Colors.error} />}
          onPress={handleLogout}
          style={styles.logoutButton}
        />

        {/* Version */}
        <Text style={styles.version}>SkillSwap v1.0.0</Text>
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
    paddingBottom: 120,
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
  settingsButton: {
    padding: 8,
  },
  profileCard: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    marginBottom: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
  },
  bio: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[700],
    marginBottom: 20,
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[200],
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
    marginTop: 2,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
    marginBottom: 12,
  },
  skillsList: {
    gap: 10,
  },
  skillItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  noSkillsText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    fontStyle: 'italic',
  },
  radiusCard: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  radiusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  radiusTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
  },
  radiusValue: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary[500],
    marginBottom: 16,
  },
  radiusButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  radiusButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
  },
  radiusButtonActive: {
    backgroundColor: Colors.primary[500],
  },
  radiusButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[600],
  },
  radiusButtonTextActive: {
    color: Colors.white,
  },
  menuSection: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  menuItemText: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[800],
  },
  logoutButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderColor: Colors.error,
  },
  version: {
    textAlign: 'center',
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[400],
  },
});
