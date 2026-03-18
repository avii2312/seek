import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { router, Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Mail, Lock, User, MapPin, Sparkles, Heart, ArrowRight, ArrowLeft } from 'lucide-react-native';
import { useAuthStore, useLocationStore } from '../../src/stores';
import { apiService } from '../../src/services';
import { Button, Input, GlassmorphicCard } from '../../src/components/ui';
import { Colors, Typography } from '../../src/constants';
import { Skill } from '../../src/types';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { register, isLoading } = useAuthStore();
  const { getCurrentLocation, latitude, longitude, city } = useLocationStore();
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  // Skill selection state
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedTeachSkills, setSelectedTeachSkills] = useState<string[]>([]);
  const [selectedLearnSkills, setSelectedLearnSkills] = useState<string[]>([]);
  const [showSkillsStep, setShowSkillsStep] = useState(false);
  const [isLoadingSkills, setIsLoadingSkills] = useState(false);

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    setIsLoadingSkills(true);
    try {
      const result = await apiService.getSkills();
      setSkills(result.skills);
    } catch (error) {
      // Demo skills
      setSkills([
        { id: '1', name: 'Python', category: 'Programming', createdAt: new Date().toISOString() },
        { id: '2', name: 'JavaScript', category: 'Programming', createdAt: new Date().toISOString() },
        { id: '3', name: 'React', category: 'Programming', createdAt: new Date().toISOString() },
        { id: '4', name: 'Spanish', category: 'Language', createdAt: new Date().toISOString() },
        { id: '5', name: 'French', category: 'Language', createdAt: new Date().toISOString() },
        { id: '6', name: 'Guitar', category: 'Music', createdAt: new Date().toISOString() },
        { id: '7', name: 'Piano', category: 'Music', createdAt: new Date().toISOString() },
        { id: '8', name: 'UI Design', category: 'Design', createdAt: new Date().toISOString() },
        { id: '9', name: 'Digital Marketing', category: 'Business', createdAt: new Date().toISOString() },
        { id: '10', name: 'Photography', category: 'Art', createdAt: new Date().toISOString() },
      ]);
    } finally {
      setIsLoadingSkills(false);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGetLocation = async () => {
    setIsGettingLocation(true);
    try {
      await getCurrentLocation();
    } catch (error) {
      Alert.alert('Location Error', 'Failed to get your location. You can add it later.');
    } finally {
      setIsGettingLocation(false);
    }
  };

  const toggleTeachSkill = (skillName: string) => {
    setSelectedTeachSkills(prev =>
      prev.includes(skillName)
        ? prev.filter(s => s !== skillName)
        : [...prev, skillName]
    );
  };

  const toggleLearnSkill = (skillName: string) => {
    setSelectedLearnSkills(prev =>
      prev.includes(skillName)
        ? prev.filter(s => s !== skillName)
        : [...prev, skillName]
    );
  };

  const handleRegister = async () => {
    if (!showSkillsStep) {
      // First step validation
      if (!validate()) return;
      setShowSkillsStep(true);
      return;
    }

    // Complete registration with skills
    try {
      await register({
        email: email.trim().toLowerCase(),
        password,
        name: name.trim(),
        city: city || undefined,
        latitude: latitude || undefined,
        longitude: longitude || undefined,
      });
      router.replace('/(tabs)/discover');
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'Please try again');
    }
  };

  const skillCategories = [...new Set(skills.map(s => s.category))];

  return (
    <LinearGradient
      colors={[Colors.secondary[50], Colors.white]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Image 
                  source={require('../../assets/seekho.png')} 
                  style={styles.logoImage} 
                  resizeMode="contain" 
                />
              </View>
              <Text style={styles.title}>Join Seekho!</Text>
              <Text style={styles.subtitle}>Create your account and start learning</Text>
            </View>

            {/* Step Indicator */}
            {!showSkillsStep && (
              <View style={styles.stepIndicator}>
                <View style={[styles.step, styles.stepActive]} />
                <View style={styles.stepLine} />
                <View style={styles.step} />
              </View>
            )}

            {showSkillsStep && (
              <View style={styles.backButtonContainer}>
                <TouchableOpacity 
                  style={styles.backButton}
                  onPress={() => setShowSkillsStep(false)}
                >
                  <ArrowLeft size={20} color={Colors.primary[600]} />
                  <Text style={styles.backButtonText}>Back to Account</Text>
                </TouchableOpacity>
              </View>
            )}

            {showSkillsStep && (
              <View style={styles.stepIndicator}>
                <View style={[styles.step, styles.stepCompleted]} />
                <View style={styles.stepLine} />
                <View style={[styles.step, styles.stepActive]} />
              </View>
            )}

            {/* Form Card */}
            <GlassmorphicCard
              borderGradient={Colors.gradients.secondary}
              style={styles.card}
            >
              {!showSkillsStep ? (
                // Step 1: Account Info
                <>
                  <Text style={styles.cardTitle}>Create Account</Text>
                  <Text style={styles.cardSubtitle}>Start swapping skills today</Text>

                  <Input
                    label="Full Name"
                    placeholder="Enter your name"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    autoComplete="name"
                    error={errors.name}
                    leftIcon={<User size={20} color={Colors.neutral[500]} />}
                  />

                  <Input
                    label="Email"
                    placeholder="Enter your email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    error={errors.email}
                    leftIcon={<Mail size={20} color={Colors.neutral[500]} />}
                  />

                  <Input
                    label="Password"
                    placeholder="Create a password"
                    value={password}
                    onChangeText={setPassword}
                    isPassword
                    autoComplete="new-password"
                    error={errors.password}
                    leftIcon={<Lock size={20} color={Colors.neutral[500]} />}
                  />

                  <Input
                    label="Confirm Password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    isPassword
                    autoComplete="new-password"
                    error={errors.confirmPassword}
                    leftIcon={<Lock size={20} color={Colors.neutral[500]} />}
                  />

                  {/* Location Section */}
                  <View style={styles.locationSection}>
                    <Text style={styles.locationLabel}>Location (Optional)</Text>
                    {city ? (
                      <View style={styles.locationDisplay}>
                        <MapPin size={16} color={Colors.success} />
                        <Text style={styles.locationText}>{city}</Text>
                      </View>
                    ) : (
                      <Button
                        title={isGettingLocation ? 'Getting Location...' : 'Add My Location'}
                        variant="outline"
                        size="sm"
                        onPress={handleGetLocation}
                        loading={isGettingLocation}
                        icon={<MapPin size={16} color={Colors.primary[500]} />}
                      />
                    )}
                    <Text style={styles.locationHint}>
                      Adding your location helps find nearby skill partners
                    </Text>
                  </View>

                  <Button
                    title="Continue to Skills"
                    onPress={handleRegister}
                    gradient
                    gradientColors={Colors.gradients.secondary}
                    fullWidth
                    style={styles.button}
                    icon={<ArrowRight size={18} color={Colors.white} />}
                    iconPosition="right"
                  />
                </>
              ) : (
                // Step 2: Skills Selection
                <>
                  <Text style={styles.cardTitle}>Select Your Skills</Text>
                  <Text style={styles.cardSubtitle}>Tell us what you can teach and want to learn</Text>

                  {/* Skills I Can Teach */}
                  <View style={styles.skillSection}>
                    <View style={styles.skillSectionHeader}>
                      <Sparkles size={18} color={Colors.secondary[500]} />
                      <Text style={styles.skillSectionTitle}>I Can Teach</Text>
                    </View>
                    <Text style={styles.skillSectionHint}>Select skills you're confident teaching</Text>

                    {skillCategories.map(category => (
                      <View key={category} style={styles.categoryGroup}>
                        <Text style={styles.categoryTitle}>{category}</Text>
                        <View style={styles.skillGrid}>
                          {skills.filter(s => s.category === category).map(skill => (
                            <TouchableOpacity
                              key={skill.id}
                              style={[
                                styles.skillChip,
                                selectedTeachSkills.includes(skill.name) && styles.skillChipSelected,
                              ]}
                              onPress={() => toggleTeachSkill(skill.name)}
                            >
                              <Text style={[
                                styles.skillChipText,
                                selectedTeachSkills.includes(skill.name) && styles.skillChipTextSelected,
                              ]}>
                                {skill.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    ))}
                  </View>

                  {/* Skills I Want to Learn */}
                  <View style={styles.skillSection}>
                    <View style={styles.skillSectionHeader}>
                      <Heart size={18} color={Colors.primary[500]} />
                      <Text style={[styles.skillSectionTitle, { color: Colors.primary[500] }]}>I Want to Learn</Text>
                    </View>
                    <Text style={styles.skillSectionHint}>Select skills you're interested in learning</Text>

                    {skillCategories.map(category => (
                      <View key={category} style={styles.categoryGroup}>
                        <Text style={styles.categoryTitle}>{category}</Text>
                        <View style={styles.skillGrid}>
                          {skills.filter(s => s.category === category).map(skill => (
                            <TouchableOpacity
                              key={skill.id}
                              style={[
                                styles.skillChip,
                                styles.skillChipLearn,
                                selectedLearnSkills.includes(skill.name) && styles.skillChipLearnSelected,
                              ]}
                              onPress={() => toggleLearnSkill(skill.name)}
                            >
                              <Text style={[
                                styles.skillChipText,
                                selectedLearnSkills.includes(skill.name) && styles.skillChipLearnTextSelected,
                              ]}>
                                {skill.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    ))}
                  </View>

                  <View style={styles.skillsSummary}>
                    <Text style={styles.skillsSummaryText}>
                      Teaching: {selectedTeachSkills.length} | Learning: {selectedLearnSkills.length}
                    </Text>
                  </View>

                  <Button
                    title={isLoading ? 'Creating Account...' : 'Complete Registration'}
                    onPress={handleRegister}
                    loading={isLoading}
                    gradient
                    gradientColors={Colors.gradients.secondary}
                    fullWidth
                    style={styles.button}
                    disabled={isLoading}
                  />
                </>
              )}
            </GlassmorphicCard>

            {/* Sign In Link */}
            {!showSkillsStep && (
              <View style={styles.signInContainer}>
                <Text style={styles.signInText}>Already have an account? </Text>
                <Link href="/(auth)/login" asChild>
                  <TouchableOpacity>
                    <Text style={styles.signInLink}>Sign In</Text>
                  </TouchableOpacity>
                </Link>
              </View>
            )}

            {showSkillsStep && (
              <View style={styles.signInContainer}>
                <TouchableOpacity onPress={() => setShowSkillsStep(false)}>
                  <Text style={styles.signInLink}>Back to Account Info</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary[600],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoImage: {
    width: 80,
    height: 80,
  },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[800],
    marginTop: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[500],
    marginTop: 4,
    textAlign: 'center',
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  step: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.neutral[300],
  },
  stepActive: {
    backgroundColor: Colors.primary[500],
    width: 16,
    height: 16,
  },
  stepCompleted: {
    backgroundColor: Colors.success,
  },
  backButtonContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: Colors.primary[50],
    borderRadius: 20,
  },
  backButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[600],
    fontWeight: Typography.fontWeight.medium,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: Colors.neutral[300],
  },
  card: {
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    textAlign: 'center',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[500],
    textAlign: 'center',
    marginBottom: 24,
  },
  locationSection: {
    marginBottom: 16,
  },
  locationLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
    marginBottom: 8,
  },
  locationDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.success + '15',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  locationText: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[800],
    fontWeight: Typography.fontWeight.medium,
  },
  locationHint: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
    marginTop: 6,
  },
  button: {
    marginTop: 8,
  },
  signInContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signInText: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[600],
  },
  signInLink: {
    fontSize: Typography.fontSize.base,
    color: Colors.secondary[600],
    fontWeight: Typography.fontWeight.semibold,
  },
  skillSection: {
    marginBottom: 20,
  },
  skillSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  skillSectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.secondary[500],
  },
  skillSectionHint: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
    marginBottom: 12,
  },
  categoryGroup: {
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[500],
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  skillGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.neutral[100],
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  skillChipSelected: {
    backgroundColor: Colors.secondary[500],
    borderColor: Colors.secondary[500],
  },
  skillChipLearn: {
    backgroundColor: Colors.white,
  },
  skillChipLearnSelected: {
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
  skillChipLearnTextSelected: {
    color: Colors.white,
  },
  skillsSummary: {
    backgroundColor: Colors.neutral[100],
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  skillsSummaryText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
    textAlign: 'center',
  },
});
