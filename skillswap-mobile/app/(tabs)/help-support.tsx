import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ChevronLeft,
  HelpCircle,
  MessageCircle,
  Mail,
  Phone,
  ChevronDown,
  ChevronUp,
  Send,
} from 'lucide-react-native';
import { Button, GlassmorphicCard } from '../../src/components/ui';
import { Colors, Typography } from '../../src/constants';

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: 'How does skill swapping work?',
    answer: 'Skill swapping is simple! You teach someone a skill you know, and in return, they teach you a skill they know. Each session earns you karma points.',
  },
  {
    question: 'How do I schedule a session?',
    answer: 'After matching with someone, go to your chat and tap "Schedule Session". Choose a time that works for both of you, and you\'ll receive a Google Meet link.',
  },
  {
    question: 'What are karma points?',
    answer: 'Karma points are our way of rewarding you for helping others. You earn points by completing sessions, maintaining streaks, and receiving positive ratings.',
  },
  {
    question: 'How do I change my skills?',
    answer: 'Go to your Profile, tap "Edit Profile", and you can update your "I Can Teach" and "I Want to Learn" skills anytime.',
  },
  {
    question: 'Is my data safe?',
    answer: 'Absolutely! We use industry-standard encryption and never share your personal information without your consent.',
  },
];

export default function HelpSupportScreen() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [message, setMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  const handleSendMessage = () => {
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }

    setSendingMessage(true);
    setTimeout(() => {
      setSendingMessage(false);
      setMessage('');
      Alert.alert('Message Sent', 'We\'ll get back to you within 24 hours!');
    }, 1500);
  };

  const supportOptions = [
    {
      id: 'chat',
      title: 'Live Chat',
      description: 'Chat with our support team',
      icon: <MessageCircle size={20} color={Colors.primary[500]} />,
      onPress: () => Alert.alert('Coming Soon', 'Live chat coming soon!'),
    },
    {
    id: 'email',
    title: 'Email Support',
    description: 'support@seekho.com',
    icon: <Mail size={20} color={Colors.secondary[500]} />,
    onPress: () => Alert.alert('Email', 'Send an email to support@seekho.com'),
  },
    {
      id: 'phone',
      title: 'Phone Support',
      description: '+1 (555) 123-4567',
      icon: <Phone size={20} color={Colors.success} />,
      onPress: () => Alert.alert('Phone', 'Call us at +1 (555) 123-4567'),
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
          <Text style={styles.headerTitle}>Help & Support</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Contact Options */}
        <Text style={styles.sectionTitle}>Contact Us</Text>
        <View style={styles.contactGrid}>
          {supportOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              style={styles.contactCard}
              onPress={option.onPress}
            >
              <View style={styles.contactIcon}>{option.icon}</View>
              <Text style={styles.contactTitle}>{option.title}</Text>
              <Text style={styles.contactDescription}>{option.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQ Section */}
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        <GlassmorphicCard style={styles.faqCard}>
          {faqs.map((faq, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.faqItem,
                index < faqs.length - 1 && styles.faqItemBorder,
              ]}
              onPress={() => toggleFaq(index)}
            >
              <View style={styles.faqQuestion}>
                <HelpCircle size={18} color={Colors.primary[500]} />
                <Text style={styles.faqQuestionText}>{faq.question}</Text>
                {expandedFaq === index ? (
                  <ChevronUp size={18} color={Colors.neutral[400]} />
                ) : (
                  <ChevronDown size={18} color={Colors.neutral[400]} />
                )}
              </View>
              {expandedFaq === index && (
                <View style={styles.faqAnswer}>
                  <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </GlassmorphicCard>

        {/* Send Message */}
        <Text style={styles.sectionTitle}>Send us a Message</Text>
        <GlassmorphicCard style={styles.messageCard}>
          <Text style={styles.messageLabel}>Your Message</Text>
          <TextInput
            style={styles.messageInput}
            value={message}
            onChangeText={setMessage}
            placeholder="How can we help you?"
            placeholderTextColor={Colors.neutral[400]}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          <Button
            title={sendingMessage ? 'Sending...' : 'Send Message'}
            onPress={handleSendMessage}
            loading={sendingMessage}
            gradient
            icon={<Send size={18} color={Colors.white} />}
            style={styles.sendButton}
          />
        </GlassmorphicCard>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>SkillSwap v1.0.0</Text>
          <Text style={styles.appCopyright}>© 2024 Seekho. All rights reserved.</Text>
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
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    paddingHorizontal: 16,
    marginBottom: 16,
    marginTop: 8,
  },
  contactGrid: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    gap: 12,
  },
  contactCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  contactTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.neutral[900],
    marginBottom: 4,
    textAlign: 'center',
  },
  contactDescription: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[500],
    textAlign: 'center',
  },
  faqCard: {
    marginHorizontal: 16,
  },
  faqItem: {
    padding: 16,
  },
  faqItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  faqQuestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  faqQuestionText: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[900],
  },
  faqAnswer: {
    marginTop: 12,
    marginLeft: 30,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: Colors.primary[200],
  },
  faqAnswerText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[600],
    lineHeight: 20,
  },
  messageCard: {
    marginHorizontal: 16,
  },
  messageLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.neutral[700],
    marginBottom: 8,
  },
  messageInput: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[900],
    borderWidth: 1,
    borderColor: Colors.neutral[200],
    minHeight: 120,
  },
  sendButton: {
    marginTop: 12,
  },
  appInfo: {
    alignItems: 'center',
    marginTop: 24,
    paddingHorizontal: 16,
  },
  appVersion: {
    fontSize: Typography.fontSize.sm,
    color: Colors.neutral[500],
    fontWeight: Typography.fontWeight.medium,
  },
  appCopyright: {
    fontSize: Typography.fontSize.xs,
    color: Colors.neutral[400],
    marginTop: 4,
  },
});
