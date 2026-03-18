import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, addDays, addHours } from 'date-fns';
import {
  X,
  Calendar,
  Clock,
  ArrowRight,
  Check,
} from 'lucide-react-native';
import { apiService } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { User } from '../../types';
import { Colors, Typography } from '../../constants';
import { Button } from '../ui';

interface SessionBookingModalProps {
  visible: boolean;
  onClose: () => void;
  matchUser: User | null;
  onSessionCreated?: () => void;
}

export default function SessionBookingModal({
  visible,
  onClose,
  matchUser,
  onSessionCreated,
}: SessionBookingModalProps) {
  const { user } = useAuthStore();
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 1));
  const [selectedTime, setSelectedTime] = useState<string>('10:00');
  const [duration, setDuration] = useState<number>(60);
  const [selectedTeachSkill, setSelectedTeachSkill] = useState<string>('');
  const [selectedLearnSkill, setSelectedLearnSkill] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
  ];

  const durationOptions = [30, 45, 60, 90, 120];

  const dateOptions = [
    addDays(new Date(), 1),
    addDays(new Date(), 2),
    addDays(new Date(), 3),
    addDays(new Date(), 4),
    addDays(new Date(), 5),
    addDays(new Date(), 6),
    addDays(new Date(), 7),
  ];

  const handleCreateSession = async () => {
    if (!user || !matchUser) return;
    if (!selectedTeachSkill || !selectedLearnSkill) {
      Alert.alert('Error', 'Please select both skills');
      return;
    }

    setIsLoading(true);
    try {
      const sessionDateTime = new Date(selectedDate);
      const [hours, minutes] = selectedTime.split(':');
      sessionDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      await apiService.createSession({
        teacherId: user.id,
        learnerId: matchUser.id,
        skillTaught: selectedTeachSkill,
        skillLearned: selectedLearnSkill,
        date: sessionDateTime.toISOString(),
        duration,
      });

      Alert.alert(
        'Session Scheduled! 🎉',
        `Your session with ${matchUser.name || 'your match'} has been scheduled.`,
        [{ text: 'OK', onPress: () => {
          resetForm();
          onSessionCreated?.();
        }}]
      );
    } catch (error) {
      console.error('Create session error:', error);
      Alert.alert('Error', 'Failed to create session. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedDate(addDays(new Date(), 1));
    setSelectedTime('10:00');
    setDuration(60);
    setSelectedTeachSkill('');
    setSelectedLearnSkill('');
    onClose();
  };

  const canProceed = () => {
    if (step === 1) return true;
    if (step === 2) return true;
    if (step === 3) return selectedTeachSkill && selectedLearnSkill;
    return true;
  };

  const userTeachSkills = matchUser?.teachSkills?.map((ts) => ts.skill.name) || [];
  const userLearnSkills = matchUser?.learnSkills?.map((ls) => ls.skill.name) || [];
  const currentUserTeachSkills = user?.teachSkills?.map((ts) => ts.skill.name) || [];
  const currentUserLearnSkills = user?.learnSkills?.map((ls) => ls.skill.name) || [];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={resetForm} style={styles.closeButton}>
            <X size={24} color={Colors.neutral[800]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Schedule Session</Text>
          <View style={styles.stepIndicator}>
            <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]} />
            <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]} />
            <View style={[styles.stepDot, step >= 3 && styles.stepDotActive]} />
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {step === 1 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>When do you want to meet?</Text>
              <Text style={styles.stepSubtitle}>
                Select a date for your skill exchange session
              </Text>

              <View style={styles.dateGrid}>
                {dateOptions.map((date, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dateOption,
                      selectedDate.toDateString() === date.toDateString() && styles.dateOptionSelected,
                    ]}
                    onPress={() => setSelectedDate(date)}
                  >
                    <Text style={[
                      styles.dateDay,
                      selectedDate.toDateString() === date.toDateString() && styles.dateTextSelected,
                    ]}>
                      {format(date, 'EEE')}
                    </Text>
                    <Text style={[
                      styles.dateNumber,
                      selectedDate.toDateString() === date.toDateString() && styles.dateTextSelected,
                    ]}>
                      {format(date, 'd')}
                    </Text>
                    <Text style={[
                      styles.dateMonth,
                      selectedDate.toDateString() === date.toDateString() && styles.dateTextSelected,
                    ]}>
                      {format(date, 'MMM')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionLabel}>Select Time</Text>
              <View style={styles.timeGrid}>
                {timeSlots.map((time) => (
                  <TouchableOpacity
                    key={time}
                    style={[
                      styles.timeOption,
                      selectedTime === time && styles.timeOptionSelected,
                    ]}
                    onPress={() => setSelectedTime(time)}
                  >
                    <Text style={[
                      styles.timeText,
                      selectedTime === time && styles.timeTextSelected,
                    ]}>
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>How long?</Text>
              <Text style={styles.stepSubtitle}>
                Choose the duration of your session
              </Text>

              <View style={styles.durationGrid}>
                {durationOptions.map((d) => (
                  <TouchableOpacity
                    key={d}
                    style={[
                      styles.durationOption,
                      duration === d && styles.durationOptionSelected,
                    ]}
                    onPress={() => setDuration(d)}
                  >
                    <Clock size={20} color={duration === d ? Colors.white : Colors.neutral[600]} />
                    <Text style={[
                      styles.durationText,
                      duration === d && styles.durationTextSelected,
                    ]}>
                      {d} min
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.sessionPreview}>
                <View style={styles.previewRow}>
                  <Calendar size={18} color={Colors.primary[500]} />
                  <Text style={styles.previewText}>
                    {format(selectedDate, 'EEEE, MMMM d')} at {selectedTime}
                  </Text>
                </View>
                <View style={styles.previewRow}>
                  <Clock size={18} color={Colors.primary[500]} />
                  <Text style={styles.previewText}>{duration} minutes</Text>
                </View>
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>What will you exchange?</Text>
              <Text style={styles.stepSubtitle}>
                Select the skills you'll teach and learn
              </Text>

              <View style={styles.skillSection}>
                <Text style={styles.skillSectionLabel}>
                  You'll teach {matchUser?.name || 'them'}:
                </Text>
                <View style={styles.skillChips}>
                  {userTeachSkills.length > 0 ? userTeachSkills.map((skill: string) => (
                    <TouchableOpacity
                      key={skill}
                      style={[
                        styles.skillChip,
                        selectedTeachSkill === skill && styles.skillChipSelected,
                      ]}
                      onPress={() => setSelectedTeachSkill(skill)}
                    >
                      <Text style={[
                        styles.skillChipText,
                        selectedTeachSkill === skill && styles.skillChipTextSelected,
                      ]}>
                        {skill}
                      </Text>
                      {selectedTeachSkill === skill && (
                        <Check size={14} color={Colors.white} />
                      )}
                    </TouchableOpacity>
                  )) : (
                    <Text style={styles.noSkillsText}>No skills to teach</Text>
                  )}
                </View>
              </View>

              <View style={styles.skillSection}>
                <Text style={styles.skillSectionLabel}>
                  You'll learn from {matchUser?.name || 'them'}:
                </Text>
                <View style={styles.skillChips}>
                  {userLearnSkills.length > 0 ? userLearnSkills.map((skill: string) => (
                    <TouchableOpacity
                      key={skill}
                      style={[
                        styles.skillChip,
                        styles.learnSkillChip,
                        selectedLearnSkill === skill && styles.skillChipSelected,
                      ]}
                      onPress={() => setSelectedLearnSkill(skill)}
                    >
                      <Text style={[
                        styles.skillChipText,
                        selectedLearnSkill === skill && styles.skillChipTextSelected,
                      ]}>
                        {skill}
                      </Text>
                      {selectedLearnSkill === skill && (
                        <Check size={14} color={Colors.white} />
                      )}
                    </TouchableOpacity>
                  )) : (
                    <Text style={styles.noSkillsText}>No skills to learn</Text>
                  )}
                </View>
              </View>

              {(!userTeachSkills.length && !userLearnSkills.length) && (
                <View style={styles.fallbackSkills}>
                  <Text style={styles.fallbackTitle}>Set up your skills first</Text>
                  <Text style={styles.fallbackText}>
                    Update your profile to add skills you can teach and want to learn.
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          {step > 1 && (
            <Button
              title="Back"
              variant="outline"
              onPress={() => setStep(step - 1)}
              style={styles.backButton}
            />
          )}
          {step < 3 ? (
            <Button
              title="Continue"
              gradient
              onPress={() => setStep(step + 1)}
              disabled={!canProceed()}
              style={styles.continueButton}
            />
          ) : (
            <Button
              title={isLoading ? 'Creating...' : 'Confirm Session'}
              gradient
              onPress={handleCreateSession}
              disabled={!canProceed() || isLoading || (!userTeachSkills.length && !userLearnSkills.length)}
              loading={isLoading}
              style={styles.continueButton}
            />
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
    backgroundColor: Colors.white,
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[900],
  },
  stepIndicator: {
    flexDirection: 'row',
    gap: 6,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.neutral[300],
  },
  stepDotActive: {
    backgroundColor: Colors.primary[500],
  },
  content: {
    flex: 1,
  },
  stepContent: {
    padding: 20,
  },
  stepTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[600],
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
    marginTop: 16,
    marginBottom: 12,
  },
  dateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  dateOption: {
    width: 70,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.white,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  dateOptionSelected: {
    backgroundColor: Colors.primary[500],
    borderColor: Colors.primary[500],
  },
  dateDay: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
    marginBottom: 4,
  },
  dateNumber: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
  },
  dateMonth: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
  },
  dateTextSelected: {
    color: Colors.white,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  timeOptionSelected: {
    backgroundColor: Colors.primary[500],
    borderColor: Colors.primary[500],
  },
  timeText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
  },
  timeTextSelected: {
    color: Colors.white,
  },
  durationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  durationOption: {
    flex: 1,
    minWidth: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.neutral[200],
  },
  durationOptionSelected: {
    backgroundColor: Colors.primary[500],
    borderColor: Colors.primary[500],
  },
  durationText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
  },
  durationTextSelected: {
    color: Colors.white,
  },
  sessionPreview: {
    backgroundColor: Colors.primary[50],
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  previewText: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[800],
  },
  skillSection: {
    marginBottom: 20,
  },
  skillSectionLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
    marginBottom: 12,
  },
  skillChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: Colors.primary[100],
    borderWidth: 1,
    borderColor: Colors.primary[200],
  },
  learnSkillChip: {
    backgroundColor: Colors.secondary[100],
    borderColor: Colors.secondary[200],
  },
  skillChipSelected: {
    backgroundColor: Colors.primary[500],
    borderColor: Colors.primary[500],
  },
  skillChipText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.primary[700],
  },
  skillChipTextSelected: {
    color: Colors.white,
  },
  noSkillsText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    fontStyle: 'italic',
  },
  fallbackSkills: {
    backgroundColor: Colors.warning[50],
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    alignItems: 'center',
  },
  fallbackTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.warning[700],
    marginBottom: 8,
  },
  fallbackText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.warning[600],
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[200],
    backgroundColor: Colors.white,
    gap: 12,
  },
  backButton: {
    flex: 1,
  },
  continueButton: {
    flex: 2,
  },
});
