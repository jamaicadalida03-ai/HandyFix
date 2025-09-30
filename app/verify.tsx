import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getAuth } from 'firebase/auth';
import React from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function VerificationScreen() {
  const auth = getAuth();
  const router = useRouter();
  const user = auth.currentUser;

  const handleVerify = async () => {
    await user?.reload();
    if (user?.emailVerified) {
      router.replace('/(tabs-customer)/home');
    } else {
      Alert.alert('Error', 'Please verify your email first.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.iconContainer}>
        <Ionicons name="mail-open-outline" size={90} color="#007AFF" />
      </View>

      <Text style={styles.title}>Verify Your Email</Text>
      <Text style={styles.subtitle}>
        Please check your inbox for the verification email we sent. Click the link to activate your account.
      </Text>

      <TouchableOpacity style={styles.verifyButton} onPress={handleVerify}>
        <Ionicons name="checkmark-done-outline" size={20} color="#fff" style={{ marginRight: 6 }} />
        <Text style={styles.buttonText}>I Verified My Email</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#F2F8FF' },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E6F4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15, color: '#023e8a' },
  subtitle: { fontSize: 16, marginBottom: 25, textAlign: 'center', color: '#555', paddingHorizontal: 10 },
  verifyButton: { 
    flexDirection: 'row',
    backgroundColor: '#007AFF', 
    padding: 15, 
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
