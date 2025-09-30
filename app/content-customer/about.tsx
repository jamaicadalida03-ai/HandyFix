import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function About() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About HandyFix</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionHeader}>About HandyFix</Text>
        <Text style={styles.text}>
          HandyFix is a professional on-demand repair booking application designed to connect users
          with verified repair professionals in their area. Our platform ensures fast, reliable, and
          secure service for all your home appliances, electronics, and more.
        </Text>

        <Text style={styles.sectionHeader}>Our Mission</Text>
        <Text style={styles.text}>
          To make repair services seamless, efficient, and trustworthy by providing a user-friendly
          platform for both customers and repair professionals.
        </Text>

        <Text style={styles.sectionHeader}>Features</Text>
        <Text style={styles.text}>
          - Browse and book verified repair professionals{'\n'}
          - View repairman portfolios and reviews{'\n'}
          - Track booking status and history{'\n'}
          - Secure payment options{'\n'}
          - Customer support and FAQs
        </Text>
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
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    marginTop: 15,
  },
  text: {
    fontSize: 14,
    color: '#aaa',
    lineHeight: 22,
    marginBottom: 10,
  },
});
