import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ChevronLeft,
  Shield,
  Lock,
  Eye,
  Fingerprint,
  Smartphone,
  Key,
  Users,
  Trash2,
} from 'lucide-react-native';
import { useAuthStore } from '../../src/stores';
import { Button, GlassmorphicCard } from '../../src/components/ui';
import { Colors, Typography } from '../../src/constants';

export default function PrivacySecurityScreen() {
  const { logout } = useAuthStore();
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [readReceiptsEnabled, setReadReceiptsEnabled] = useState(true);
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);

  const handleLogout = async () => {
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

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Coming Soon', 'Account deletion will be available soon.');
          },
        },
      ]
    );
  };

  const privacyOptions = [
    {
      id: 'read_receipts',
      title: 'Read Receipts',
      description: 'Show when you\'ve read messages',
      icon: <Eye size={20} color={Colors.primary[500]} />,
      value: readReceiptsEnabled,
      onToggle: setReadReceiptsEnabled,
    },
    {
      id: 'online_status',
      title: 'Show Online Status',
      description: 'Let others see when you\'re online',
      icon: <Smartphone size={20} color={Colors.success} />,
      value: showOnlineStatus,
      onToggle: setShowOnlineStatus,
    },
    {
      id: 'profile_visibility',
      title: 'Profile Visibility',
      description: 'Who can see your profile',
      icon: <Users size={20} color={Colors.secondary[500]} />,
      onPress: () => Alert.alert('Coming Soon', 'Profile visibility settings coming soon.'),
    },
  ];

  const securityOptions = [
    {
      id: 'biometric',
      title: 'Biometric Login',
      description: 'Use fingerprint or face ID',
      icon: <Fingerprint size={20} color={Colors.warning} />,
      value: biometricEnabled,
      onToggle: setBiometricEnabled,
    },
    {
      id: '2fa',
      title: 'Two-Factor Authentication',
      description: 'Add an extra layer of security',
      icon: <Lock size={20} color={Colors.error} />,
      value: twoFactorEnabled,
      onToggle: setTwoFactorEnabled,
    },
    {
      id: 'change_password',
      title: 'Change Password',
      description: 'Update your account password',
      icon: <Key size={20} color={Colors.info} />,
      onPress: () => Alert.alert('Coming Soon', 'Password change coming soon.'),
    },
    {
      id: 'active_sessions',
      title: 'Active Sessions',
      description: 'Manage your logged-in devices',
      icon: <Smartphone size={20} color={Colors.success} />,
      onPress: () => Alert.alert('Coming Soon', 'Active sessions management coming soon.'),
    },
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
          <Text style={styles.headerTitle}>Privacy & Security</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Privacy Section */}
        <Text style={styles.sectionTitle}>Privacy</Text>
        <GlassmorphicCard style={styles.card}>
          {privacyOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              style={styles.optionItem}
              onPress={option.onPress}
              disabled={option.value !== undefined}
            >
              <View style={styles.optionInfo}>
                <View style={styles.optionIcon}>{option.icon}</View>
                <View>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>
                </View>
              </View>
              {option.value !== undefined ? (
                <Switch
                  value={option.value}
                  onValueChange={option.onToggle}
                  trackColor={{
                    false: Colors.neutral[300],
                    true: Colors.primary[500] + '60',
                  }}
                  thumbColor={option.value ? Colors.primary[500] : Colors.neutral[400]}
                />
              ) : (
                <ChevronLeft size={20} color={Colors.neutral[400]} style={{ transform: [{ rotate: '180deg' }] }} />
              )}
            </TouchableOpacity>
          ))}
        </GlassmorphicCard>

        {/* Security Section */}
        <Text style={styles.sectionTitle}>Security</Text>
        <GlassmorphicCard style={styles.card}>
          {securityOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              style={styles.optionItem}
              onPress={option.onPress}
              disabled={option.value !== undefined}
            >
              <View style={styles.optionInfo}>
                <View style={styles.optionIcon}>{option.icon}</View>
                <View>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>
                </View>
              </View>
              {option.value !== undefined ? (
                <Switch
                  value={option.value}
                  onValueChange={option.onToggle}
                  trackColor={{
                    false: Colors.neutral[300],
                    true: Colors.primary[500] + '60',
                  }}
                  thumbColor={option.value ? Colors.primary[500] : Colors.neutral[400]}
                />
              ) : (
                <ChevronLeft size={20} color={Colors.neutral[400]} style={{ transform: [{ rotate: '180deg' }] }} />
              )}
            </TouchableOpacity>
          ))}
        </GlassmorphicCard>

        {/* Danger Zone */}
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <GlassmorphicCard style={styles.card}>
          <TouchableOpacity style={styles.optionItem} onPress={handleDeleteAccount}>
            <View style={styles.optionInfo}>
              <View style={[styles.optionIcon, { backgroundColor: Colors.error + '20' }]}>
                <Trash2 size={20} color={Colors.error} />
              </View>
              <View>
                <Text style={[styles.optionTitle, { color: Colors.error }]}>Delete Account</Text>
                <Text style={styles.optionDescription}>Permanently delete your account and data</Text>
              </View>
            </View>
          </TouchableOpacity>
        </GlassmorphicCard>

        {/* Logout Button */}
        <Button
          title="Logout"
          variant="outline"
          onPress={handleLogout}
          icon={<Smartphone size={18} color={Colors.error} />}
          style={styles.logoutButton}
        />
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
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    paddingHorizontal: 16,
    marginBottom: 16,
    marginTop: 8,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  optionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 16,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[900],
  },
  optionDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    marginTop: 2,
  },
  logoutButton: {
    marginHorizontal: 16,
    borderColor: Colors.error,
    marginTop: 8,
  },
});
