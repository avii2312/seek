import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ChevronLeft,
  Heart,
  MessageCircle,
  Calendar,
  Gift,
  Users,
} from 'lucide-react-native';
import { Colors, Typography } from '../../src/constants';

interface NotificationSetting {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
}

export default function NotificationsScreen() {
  const [settings, setSettings] = useState<NotificationSetting[]>([
    {
      id: 'new_matches',
      title: 'New Matches',
      description: 'Get notified when you match with someone',
      icon: <Heart size={20} color={Colors.secondary[500]} />,
      enabled: true,
    },
    {
      id: 'messages',
      title: 'Messages',
      description: 'Get notified when you receive a message',
      icon: <MessageCircle size={20} color={Colors.primary[500]} />,
      enabled: true,
    },
    {
      id: 'sessions',
      title: 'Session Reminders',
      description: 'Get reminded before your scheduled sessions',
      icon: <Calendar size={20} color={Colors.success} />,
      enabled: true,
    },
    {
      id: 'rewards',
      title: 'Rewards & Badges',
      description: 'Get notified when you earn karma or badges',
      icon: <Gift size={20} color={Colors.warning} />,
      enabled: false,
    },
    {
      id: 'new_users',
      title: 'New Users Nearby',
      description: 'Get notified when new skill partners join nearby',
      icon: <Users size={20} color={Colors.info} />,
      enabled: false,
    },
  ]);

  const [emailSettings, setEmailSettings] = useState({
    weeklyDigest: true,
    marketingEmails: false,
    newFeatures: true,
  });

  const toggleSetting = (id: string) => {
    setSettings(prev =>
      prev.map(setting =>
        setting.id === id
          ? { ...setting, enabled: !setting.enabled }
          : setting
      )
    );
  };

  const recentNotifications = [
    { id: '1', type: 'match', title: 'It\'s a Match!', message: 'You and Sarah Johnson matched!', time: '2 hours ago', unread: true },
    { id: '2', type: 'message', title: 'New message from Mike', message: 'Hey! Are you available for a session tomorrow?', time: '5 hours ago', unread: true },
    { id: '3', type: 'session', title: 'Session Reminder', message: 'Your session with Elena starts in 1 hour', time: '1 day ago', unread: false },
    { id: '4', type: 'reward', title: 'Badge Earned!', message: 'You earned the "Fast Learner" badge', time: '2 days ago', unread: false },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={24} color={Colors.neutral[800]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={styles.headerRight} />
        </View>

        <View style={styles.notificationsList}>
          {recentNotifications.map(notification => (
            <TouchableOpacity
              key={notification.id}
              style={[
                styles.notificationItem,
                notification.unread && styles.notificationUnread,
              ]}
            >
              <View style={styles.notificationIconContainer}>
                {notification.type === 'match' && <Heart size={20} color={Colors.secondary[500]} />}
                {notification.type === 'message' && <MessageCircle size={20} color={Colors.primary[500]} />}
                {notification.type === 'session' && <Calendar size={20} color={Colors.success} />}
                {notification.type === 'reward' && <Gift size={20} color={Colors.warning} />}
              </View>
              <View style={styles.notificationContent}>
                <Text style={styles.notificationTitle}>{notification.title}</Text>
                <Text style={styles.notificationMessage} numberOfLines={2}>
                  {notification.message}
                </Text>
                <Text style={styles.notificationTime}>{notification.time}</Text>
              </View>
              {notification.unread && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Push Notifications</Text>
        <View style={styles.settingsCard}>
          {settings.map(setting => (
            <View key={setting.id} style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <View style={styles.settingIcon}>{setting.icon}</View>
                <View>
                  <Text style={styles.settingTitle}>{setting.title}</Text>
                  <Text style={styles.settingDescription}>{setting.description}</Text>
                </View>
              </View>
              <Switch
                value={setting.enabled}
                onValueChange={() => toggleSetting(setting.id)}
                trackColor={{
                  false: Colors.neutral[300],
                  true: Colors.primary[500] + '60',
                }}
                thumbColor={setting.enabled ? Colors.primary[500] : Colors.neutral[400]}
              />
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Email Notifications</Text>
        <View style={styles.settingsCard}>
          <View style={styles.settingItem}>
            <Text style={styles.settingTitle}>Weekly Digest</Text>
            <Switch
              value={emailSettings.weeklyDigest}
              onValueChange={() => setEmailSettings(prev => ({ ...prev, weeklyDigest: !prev.weeklyDigest }))}
              trackColor={{ false: Colors.neutral[300], true: Colors.primary[500] + '60' }}
              thumbColor={emailSettings.weeklyDigest ? Colors.primary[500] : Colors.neutral[400]}
            />
          </View>
          <View style={styles.settingItem}>
            <Text style={styles.settingTitle}>Marketing Emails</Text>
            <Switch
              value={emailSettings.marketingEmails}
              onValueChange={() => setEmailSettings(prev => ({ ...prev, marketingEmails: !prev.marketingEmails }))}
              trackColor={{ false: Colors.neutral[300], true: Colors.primary[500] + '60' }}
              thumbColor={emailSettings.marketingEmails ? Colors.primary[500] : Colors.neutral[400]}
            />
          </View>
          <View style={styles.settingItem}>
            <Text style={styles.settingTitle}>New Features</Text>
            <Switch
              value={emailSettings.newFeatures}
              onValueChange={() => setEmailSettings(prev => ({ ...prev, newFeatures: !prev.newFeatures }))}
              trackColor={{ false: Colors.neutral[300], true: Colors.primary[500] + '60' }}
              thumbColor={emailSettings.newFeatures ? Colors.primary[500] : Colors.neutral[400]}
            />
          </View>
        </View>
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
  headerRight: {
    width: 40,
  },
  notificationsList: {
    backgroundColor: Colors.white,
    marginBottom: 24,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  notificationUnread: {
    backgroundColor: Colors.primary[50],
  },
  notificationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[900],
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[400],
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary[500],
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  settingsCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    borderRadius: 16,
    marginBottom: 24,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 16,
  },
  settingIcon: {
    marginRight: 12,
  },
  settingTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[900],
  },
  settingDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    marginTop: 2,
  },
});
