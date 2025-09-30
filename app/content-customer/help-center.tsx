import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const faqs = [
  {
    id: '1',
    question: 'How do I book a repair service?',
    answer: 'Simply browse services, select a repairman, fill out the booking form, and confirm.',
  },
  {
    id: '2',
    question: 'Can I cancel my booking?',
    answer: 'Yes, go to your booking history and tap the "Cancel" button on the relevant booking.',
  },
  {
    id: '3',
    question: 'How do I rate a repairman?',
    answer: 'After your booking is completed, go to your booking history and submit a rating.',
  },
  {
    id: '4',
    question: 'Are the repairmen verified?',
    answer: 'Yes, all repair professionals on HandyFix are verified for quality and reliability.',
  },
  {
    id: '5',
    question: 'How do I contact support?',
    answer: 'You can contact support via the "Help Center" or through the app’s chat feature.',
  },
];

export default function HelpCenter() {
  const insets = useSafeAreaInsets();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const router = useRouter();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help Center</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {faqs.map((faq) => (
          <View key={faq.id} style={styles.faqCard}>
            <TouchableOpacity
              style={styles.questionRow}
              onPress={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
            >
              <Text style={styles.questionText}>{faq.question}</Text>
              <Ionicons
                name={expandedId === faq.id ? 'chevron-up' : 'chevron-down'}
                size={20}
                color="#fff"
              />
            </TouchableOpacity>
            {expandedId === faq.id && <Text style={styles.answerText}>{faq.answer}</Text>}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#111',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: { marginRight: 10 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },

  content: {
    paddingHorizontal: 15,
    paddingVertical: 20,
    paddingBottom: 30,
  },

  faqCard: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  questionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  questionText: { fontSize: 15, fontWeight: '600', color: '#fff', flex: 1, marginRight: 10 },
  answerText: { fontSize: 14, color: '#aaa', marginTop: 10, lineHeight: 20 },
});
