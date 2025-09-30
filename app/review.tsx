import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function PendingReviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleContinue = () => {
    router.replace('/(tabs-repairman)/home');
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.iconContainer}>
        <Ionicons name="time-outline" size={90} color="#000" />
      </View>

      <Text style={styles.title}>Account Under Review</Text>
      <Text style={styles.subtitle}>
        Our team is now reviewing your documents. You will be notified once your account is approved.
      </Text>

      <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
        <Ionicons name="arrow-forward-outline" size={20} color="#fff" style={{ marginRight: 6 }} />
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#fff',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15, color: '#000' },
  subtitle: { fontSize: 16, marginBottom: 25, textAlign: 'center', color: '#555', paddingHorizontal: 10 },
  continueButton: {
    flexDirection: 'row',
    backgroundColor: '#000',
    padding: 15,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
