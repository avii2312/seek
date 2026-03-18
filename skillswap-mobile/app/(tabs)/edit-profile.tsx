import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  ChevronLeft,
  User,
  MapPin,
  Sparkles,
  Heart,
  Save,
  Camera,
  Plus,
  X,
} from 'lucide-react-native';
import { useAuthStore } from '../../src/stores';
import { apiService } from '../../src/services';
import { Button, Avatar, Badge, GlassmorphicCard, Input } from '../../src/components/ui';
import { Colors, Typography } from '../../src/constants';
import { Skill } from '../../src/types';

export default function EditProfileScreen() {
  const { user, updateUser, refreshUser } = useAuthStore();
  
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [city, setCity] = useState(user?.city || '');
  const [avatarUri, setAvatarUri] = useState(user?.avatar || null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedTeachSkills, setSelectedTeachSkills] = useState<string[]>([]);
  const [selectedLearnSkills, setSelectedLearnSkills] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'teach' | 'learn'>('teach');
  const [showAddSkillModal, setShowAddSkillModal] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Other');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    setIsLoading(true);
    try {
      const result = await apiService.getSkills();
      setSkills(result.skills);
      
      // Pre-select user's existing skills
      if (user?.teachSkills) {
        setSelectedTeachSkills(user.teachSkills.map(ts => ts.skill.name));
      }
      if (user?.learnSkills) {
        setSelectedLearnSkills(user.learnSkills.map(ls => ls.skill.name));
      }
    } catch (error) {
      console.error('Error loading skills:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant permission to access your photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setIsUploading(true);
      try {
        // In a real app, upload to server and get URL
        // For now, use local URI
        setAvatarUri(result.assets[0].uri);
      } catch (error) {
        Alert.alert('Error', 'Failed to upload image');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const toggleSkill = (skillName: string, type: 'teach' | 'learn') => {
    if (type === 'teach') {
      setSelectedTeachSkills(prev =>
        prev.includes(skillName)
          ? prev.filter(s => s !== skillName)
          : [...prev, skillName]
      );
    } else {
      setSelectedLearnSkills(prev =>
        prev.includes(skillName)
          ? prev.filter(s => s !== skillName)
          : [...prev, skillName]
      );
    }
  };

  const addNewSkill = async () => {
    if (!newSkillName.trim()) {
      Alert.alert('Error', 'Please enter a skill name');
      return;
    }

    try {
      const newSkill = await apiService.createSkill({
        name: newSkillName.trim(),
        category: newSkillCategory,
      });
      
      // Reload skills and select the new one
      const result = await apiService.getSkills();
      setSkills(result.skills);
      
      // Select the new skill in the current tab
      if (activeTab === 'teach') {
        setSelectedTeachSkills(prev => [...prev, newSkill.name]);
      } else {
        setSelectedLearnSkills(prev => [...prev, newSkill.name]);
      }
      
      setShowAddSkillModal(false);
      setNewSkillName('');
      Alert.alert('Success', `Skill "${newSkill.name}" added successfully!`);
    } catch (error: any) {
      if (error.message?.includes('already exists')) {
        // Skill exists, just select it
        const existingSkill = skills.find(s => s.name.toLowerCase() === newSkillName.trim().toLowerCase());
        if (existingSkill) {
          if (activeTab === 'teach') {
            setSelectedTeachSkills(prev => [...prev, existingSkill.name]);
          } else {
            setSelectedLearnSkills(prev => [...prev, existingSkill.name]);
          }
        }
        setShowAddSkillModal(false);
        setNewSkillName('');
      } else {
        Alert.alert('Error', 'Failed to create skill');
      }
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Update profile
      await updateUser({
        name,
        bio,
        city,
        avatar: avatarUri || undefined,
      });

      // Update skills - prepare skill objects with their categories
      const teachSkillsData = selectedTeachSkills.map(name => {
        const skill = skills.find(s => s.name === name);
        return { name, category: skill?.category || 'Other', level: 'Beginner' as const };
      });
      
      const learnSkillsData = selectedLearnSkills.map(name => {
        const skill = skills.find(s => s.name === name);
        return { name, category: skill?.category || 'Other', level: 'Beginner' as const };
      });

      // Save skills to server
      await apiService.updateUserSkills({
        teachSkills: teachSkillsData,
        learnSkills: learnSkillsData,
      });

      // Refresh user data from server
      await refreshUser();
      
      Alert.alert('Success', 'Profile updated successfully!');
      router.back();
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const skillCategories = [...new Set(skills.map(s => s.category))];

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
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSave} disabled={isSaving}>
            <Text style={styles.saveText}>
              {isSaving ? 'Saving...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <TouchableOpacity style={styles.avatarContainer} onPress={pickImage}>
            <Avatar
              uri={avatarUri}
              name={user?.name}
              size="xl"
              borderGradient
            />
            <View style={styles.cameraIcon}>
              {isUploading ? (
                <Text style={styles.cameraText}>...</Text>
              ) : (
                <Camera size={20} color={Colors.white} />
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={pickImage}>
            <Text style={styles.changePhotoText}>Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Basic Info */}
        <GlassmorphicCard style={styles.card}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor={Colors.neutral[400]}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Bio</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell us about yourself..."
              placeholderTextColor={Colors.neutral[400]}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>City</Text>
            <View style={styles.inputWithIcon}>
              <MapPin size={18} color={Colors.neutral[500]} />
              <TextInput
                style={styles.inputNoIcon}
                value={city}
                onChangeText={setCity}
                placeholder="Enter your city"
                placeholderTextColor={Colors.neutral[400]}
              />
            </View>
          </View>
        </GlassmorphicCard>

        {/* Skills Section */}
        <GlassmorphicCard style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <TouchableOpacity 
              style={styles.addSkillButton}
              onPress={() => setShowAddSkillModal(true)}
            >
              <Plus size={16} color={Colors.primary[500]} />
              <Text style={styles.addSkillText}>Add New</Text>
            </TouchableOpacity>
          </View>
          
          {/* Tab Buttons */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'teach' && styles.tabActive]}
              onPress={() => setActiveTab('teach')}
            >
              <Sparkles size={16} color={activeTab === 'teach' ? Colors.white : Colors.neutral[600]} />
              <Text style={[styles.tabText, activeTab === 'teach' && styles.tabTextActive]}>
                I Can Teach
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'learn' && styles.tabActive]}
              onPress={() => setActiveTab('learn')}
            >
              <Heart size={16} color={activeTab === 'learn' ? Colors.white : Colors.neutral[600]} />
              <Text style={[styles.tabText, activeTab === 'learn' && styles.tabTextActive]}>
                I Want to Learn
              </Text>
            </TouchableOpacity>
          </View>

          {/* Skills by Category */}
          <View style={styles.skillsContainer}>
            {skillCategories.map(category => {
              const categorySkills = skills.filter(s => s.category === category);
              if (categorySkills.length === 0) return null;
              
              return (
                <View key={category} style={styles.categoryGroup}>
                  <Text style={styles.categoryTitle}>{category}</Text>
                  <View style={styles.skillGrid}>
                    {categorySkills.map(skill => {
                      const isSelected = activeTab === 'teach'
                        ? selectedTeachSkills.includes(skill.name)
                        : selectedLearnSkills.includes(skill.name);
                      
                      return (
                        <TouchableOpacity
                          key={skill.id}
                          style={[
                            styles.skillChip,
                            isSelected && activeTab === 'teach' && styles.skillChipTeachSelected,
                            isSelected && activeTab === 'learn' && styles.skillChipLearnSelected,
                          ]}
                          onPress={() => toggleSkill(skill.name, activeTab)}
                        >
                          <Text
                            style={[
                              styles.skillChipText,
                              isSelected && styles.skillChipTextSelected,
                            ]}
                          >
                            {skill.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>

          {/* Selected Count */}
          <Text style={styles.selectedCount}>
            {activeTab === 'teach'
              ? `${selectedTeachSkills.length} skills selected`
              : `${selectedLearnSkills.length} skills selected`}
          </Text>
        </GlassmorphicCard>

        {/* Save Button */}
        <Button
          title="Save Changes"
          onPress={handleSave}
          loading={isSaving}
          gradient
          icon={<Save size={18} color={Colors.white} />}
          style={styles.saveButton}
        />
      </ScrollView>

      {/* Add Skill Modal */}
      <Modal
        visible={showAddSkillModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddSkillModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Skill</Text>
              <TouchableOpacity onPress={() => setShowAddSkillModal(false)}>
                <X size={24} color={Colors.neutral[600]} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Skill Name</Text>
                <TextInput
                  style={styles.input}
                  value={newSkillName}
                  onChangeText={setNewSkillName}
                  placeholder="e.g., Python Programming"
                  placeholderTextColor={Colors.neutral[400]}
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Category</Text>
                <View style={styles.categoryPicker}>
                  {['Programming', 'Language', 'Music', 'Art', 'Business', 'Other'].map(cat => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryOption,
                        newSkillCategory === cat && styles.categoryOptionSelected,
                      ]}
                      onPress={() => setNewSkillCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.categoryOptionText,
                          newSkillCategory === cat && styles.categoryOptionTextSelected,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
            
            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setShowAddSkillModal(false)}
                style={styles.modalButton}
              />
              <Button
                title="Add Skill"
                onPress={addNewSkill}
                gradient
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  saveText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.primary[500],
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary[500],
    borderRadius: 20,
    padding: 8,
    borderWidth: 3,
    borderColor: Colors.white,
  },
  cameraText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  changePhotoText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
    fontWeight: Typography.fontWeight.medium,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[900],
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  inputNoIcon: {
    flex: 1,
    paddingVertical: 12,
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[900],
    marginLeft: 8,
  },
  textArea: {
    minHeight: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  addSkillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.primary[50],
    borderRadius: 8,
  },
  addSkillText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.primary[500],
  },
  tabContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.neutral[100],
  },
  tabActive: {
    backgroundColor: Colors.primary[500],
  },
  tabText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[600],
  },
  tabTextActive: {
    color: Colors.white,
  },
  skillsContainer: {
    gap: 16,
  },
  categoryGroup: {},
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
  skillChipTeachSelected: {
    backgroundColor: Colors.secondary[500],
    borderColor: Colors.secondary[500],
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
  selectedCount: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    marginTop: 16,
    textAlign: 'center',
  },
  saveButton: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  modalTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  modalBody: {
    padding: 20,
  },
  categoryPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.neutral[100],
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  categoryOptionSelected: {
    backgroundColor: Colors.primary[500],
    borderColor: Colors.primary[500],
  },
  categoryOptionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[700],
  },
  categoryOptionTextSelected: {
    color: Colors.white,
    fontWeight: Typography.fontWeight.medium,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[200],
  },
  modalButton: {
    flex: 1,
  },
});
