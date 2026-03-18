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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  X,
  Star as StarIcon,
  ThumbsUp,
  MessageCircle,
} from 'lucide-react-native';
import { apiService } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { Session } from '../../types';
import { Colors, Typography } from '../../constants';
import { Button } from '../ui';

interface SessionReviewModalProps {
  visible: boolean;
  onClose: () => void;
  session: Session | null;
  onReviewSubmitted?: () => void;
}

export default function SessionReviewModal({
  visible,
  onClose,
  session,
  onReviewSubmitted,
}: SessionReviewModalProps) {
  const { user } = useAuthStore();
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [teacherRating, setTeacherRating] = useState(5);
  const [learnerRating, setLearnerRating] = useState(5);
  const [isLoading, setIsLoading] = useState(false);

  const isTeacher = session?.teacherId === user?.id;
  const revieweeId = isTeacher ? session?.learnerId || '' : session?.teacherId || '';

  const handleSubmitReview = async () => {
    if (!session) return;

    setIsLoading(true);
    try {
      await apiService.createSessionReview({
        sessionId: session.id,
        revieweeId,
        rating,
        reviewText: reviewText || undefined,
        teacherRating: isTeacher ? rating : teacherRating,
        learnerRating: isTeacher ? learnerRating : rating,
      });

      Alert.alert(
        'Review Submitted! 🌟',
        'Thank you for your feedback.',
        [{ text: 'OK', onPress: () => {
          resetForm();
          onReviewSubmitted?.();
        }}]
      );
    } catch (error) {
      console.error('Submit review error:', error);
      Alert.alert('Error', 'Failed to submit review. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setRating(5);
    setReviewText('');
    setTeacherRating(5);
    setLearnerRating(5);
    onClose();
  };

  const renderStarRating = (
    value: number,
    onChange: (value: number) => void,
    label?: string
  ) => (
    <View style={styles.ratingContainer}>
      {label && <Text style={styles.ratingLabel}>{label}</Text>}
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => onChange(star)}
            style={styles.starButton}
          >
            <StarIcon
              size={32}
              color={star <= value ? Colors.warning : Colors.neutral[300]}
              fill={star <= value ? Colors.warning : 'transparent'}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (!session) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={resetForm} style={styles.closeButton}>
            <X size={24} color={Colors.neutral[800]} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Leave a Review</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Session Info */}
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionLabel}>Session with</Text>
            <Text style={styles.sessionPartner}>
              {isTeacher ? session.learner?.name : session.teacher?.name}
            </Text>
            <View style={styles.skillsRow}>
              <View style={styles.skillBadge}>
                <Text style={styles.skillBadgeText}>
                  You {isTeacher ? 'taught' : 'learned'}: {isTeacher ? session.skillTaught : session.skillLearned}
                </Text>
              </View>
            </View>
          </View>

          {/* Overall Rating */}
          <View style={styles.ratingSection}>
            <Text style={styles.sectionTitle}>How was your experience?</Text>
            {renderStarRating(rating, setRating)}
          </View>

          {/* Teacher Rating */}
          <View style={styles.ratingSection}>
            <Text style={styles.sectionTitle}>
              Rate as a {isTeacher ? 'Teacher' : 'Learner'}
            </Text>
            {isTeacher 
              ? renderStarRating(teacherRating, setTeacherRating, 'Your teaching')
              : renderStarRating(learnerRating, setLearnerRating, 'Their teaching')
            }
          </View>

          {/* Review Text */}
          <View style={styles.reviewSection}>
            <Text style={styles.sectionTitle}>Share your experience (optional)</Text>
            <TextInput
              style={styles.reviewInput}
              value={reviewText}
              onChangeText={setReviewText}
              placeholder="What did you like about this session?"
              placeholderTextColor={Colors.neutral[400]}
              multiline
              numberOfLines={4}
              maxLength={500}
            />
            <Text style={styles.charCount}>{reviewText.length}/500</Text>
          </View>

          {/* Quick Feedback */}
          <View style={styles.quickFeedback}>
            <Text style={styles.sectionTitle}>Quick feedback</Text>
            <View style={styles.quickButtons}>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => setReviewText(prev => prev + 'Great teacher! ')}
              >
                <ThumbsUp size={16} color={Colors.primary[500]} />
                <Text style={styles.quickButtonText}>Great teacher</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => setReviewText(prev => prev + 'Very knowledgeable! ')}
              >
                <StarIcon size={16} color={Colors.warning} />
                <Text style={styles.quickButtonText}>Very knowledgeable</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickButton}
                onPress={() => setReviewText(prev => prev + 'Would recommend! ')}
              >
                <ThumbsUp size={16} color={Colors.success} />
                <Text style={styles.quickButtonText}>Would recommend</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Button
            title="Skip"
            variant="outline"
            onPress={resetForm}
            style={styles.skipButton}
          />
          <Button
            title={isLoading ? 'Submitting...' : 'Submit Review'}
            gradient
            onPress={handleSubmitReview}
            loading={isLoading}
            style={styles.submitButton}
          />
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
  content: {
    flex: 1,
  },
  sessionInfo: {
    backgroundColor: Colors.white,
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  sessionLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    marginBottom: 4,
  },
  sessionPartner: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    marginBottom: 12,
  },
  skillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  skillBadge: {
    backgroundColor: Colors.primary[100],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillBadgeText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[700],
    fontWeight: Typography.fontWeight.medium,
  },
  ratingSection: {
    backgroundColor: Colors.white,
    padding: 20,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[800],
    marginBottom: 16,
  },
  ratingContainer: {
    alignItems: 'center',
  },
  ratingLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  starButton: {
    padding: 4,
  },
  reviewSection: {
    backgroundColor: Colors.white,
    padding: 20,
    marginTop: 12,
  },
  reviewInput: {
    backgroundColor: Colors.neutral[50],
    borderRadius: 12,
    padding: 16,
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[900],
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[400],
    textAlign: 'right',
    marginTop: 8,
  },
  quickFeedback: {
    backgroundColor: Colors.white,
    padding: 20,
    marginTop: 12,
  },
  quickButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: Colors.neutral[100],
  },
  quickButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[700],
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
  skipButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
});
