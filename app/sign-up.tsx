import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from 'firebase/auth';
import { doc, getFirestore, setDoc } from 'firebase/firestore';
import React, { useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { auth } from '../firebaseConfig';

export default function SignUpScreen() {
  const router = useRouter();
  const db = getFirestore();

  const [role, setRole] = useState<'Customer' | 'Repairman'>('Customer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');

  const [availability, setAvailability] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');
  const [credentialFile, setCredentialFile] = useState<{ name: string; uri: string } | null>(null);

  const [showPassword, setShowPassword] = useState(false);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        multiple: false,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setCredentialFile({ name: file.name ?? 'file', uri: file.uri });
      }
    } catch (err: any) {
      Alert.alert('Error picking file', err.message);
    }
  };

  const handleSignUp = async () => {
    if (!fullName || !email || !password || !contactNumber) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    if (role === 'Customer' && !address) {
      Alert.alert('Error', 'Please provide your complete address');
      return;
    }
    if (role === 'Repairman' && (!availability || !serviceType || !yearsExperience || !credentialFile)) {
      Alert.alert('Error', 'Please fill in all repairman details and upload credential');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await sendEmailVerification(user);

      await setDoc(doc(db, 'users', user.uid), {
        name: fullName,
        email: email,
        role: role,
        contactNumber: contactNumber,
        address: role === 'Customer' ? address : null,
        availability: role === 'Repairman' ? availability : null,
        serviceType: role === 'Repairman' ? serviceType : null,
        yearsExperience: role === 'Repairman' ? yearsExperience : null,
        password: password,
        credential: role === 'Repairman' ? (credentialFile?.uri ?? '') : null,
        isVerified: role == 'Customer' ? false : true,
        isApproved: role === 'Repairman' ? false : true,
      });
      
      if (role === 'Customer') router.push('/verify');
      else router.push('/review');
    } catch (err: any) {
      Alert.alert('Error creating account', err.message);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 25, paddingTop: 20, paddingBottom: 50 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Ionicons
              name="person-add-outline"
              size={85}
              color="#fff"
              style={{ alignSelf: 'center', marginBottom: 9, marginTop: 40 }}
            />
            <Text style={styles.title}>Create Your Account</Text>
            <Text style={styles.subtitle}>Sign up to get started</Text>

            {/* Role selection */}
            <View style={styles.segmented}>
              <TouchableOpacity
                style={[styles.segment, role === 'Customer' && styles.segmentActive]}
                onPress={() => setRole('Customer')}
              >
                <Ionicons
                  name="home-outline"
                  size={20}
                  color={role === 'Customer' ? '#fff' : '#fff'}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.segmentText, role === 'Customer' && styles.segmentTextActive]}>Customer</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.segment, role === 'Repairman' && styles.segmentActive]}
                onPress={() => setRole('Repairman')}
              >
                <Ionicons
                  name="construct-outline"
                  size={20}
                  color={role === 'Repairman' ? '#fff' : '#fff'}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.segmentText, role === 'Repairman' && styles.segmentTextActive]}>Repairman</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Full Name"
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="Email"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              placeholderTextColor="#888"
            />
            <View style={styles.input}>
              <TextInput
                placeholder="Password"
                style={{ flex: 1, color: '#fff' }}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                placeholderTextColor="#888"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#fff"
                />
              </TouchableOpacity>
            </View>
            <TextInput
              placeholder="Contact Number"
              style={styles.input}
              value={contactNumber}
              onChangeText={setContactNumber}
              keyboardType="phone-pad"
              placeholderTextColor="#888"
            />

            {role === 'Customer' && (
              <TextInput
                placeholder="Complete Address"
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                placeholderTextColor="#888"
              />
            )}

            {role === 'Repairman' && (
              <>
                <TextInput
                  placeholder="Availability (e.g. Mon-Fri 9am-5pm)"
                  style={styles.input}
                  value={availability}
                  onChangeText={setAvailability}
                  placeholderTextColor="#888"
                />
                <TextInput
                  placeholder="Type of Service (e.g. Plumbing, Electrical)"
                  style={styles.input}
                  value={serviceType}
                  onChangeText={setServiceType}
                  placeholderTextColor="#888"
                />
                <TextInput
                  placeholder="Years of Experience"
                  style={styles.input}
                  keyboardType="numeric"
                  value={yearsExperience}
                  onChangeText={setYearsExperience}
                  placeholderTextColor="#888"
                />
                <TouchableOpacity style={styles.uploadButton} onPress={pickDocument}>
                  <Ionicons
                    name="document-attach-outline"
                    size={20}
                    color="#fff"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.uploadText}>
                    {credentialFile ? credentialFile.name : 'Upload Credential / ID'}
                  </Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity style={styles.signupButton} onPress={handleSignUp}>
              <Text style={styles.signupText}>Sign Up</Text>
            </TouchableOpacity>

            <Text style={styles.bottomText}>
              Have an account?{' '}
              <Text style={styles.signUpLink} onPress={() => router.push('/sign-in')}>
                Sign in!
              </Text>
            </Text>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', textAlign: 'center', color: '#fff', marginBottom: 4, fontFamily: 'sans-serif-condensed' },
  subtitle: { fontSize: 16, textAlign: 'center', color: '#ccc', marginBottom: 20, fontFamily: 'sans-serif-light' },
  segmented: { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  segment: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 25, marginHorizontal: 5, backgroundColor: '#222' },
  segmentActive: { backgroundColor: '#fff' },
  segmentText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  segmentTextActive: { color: '#000' },
  input: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#555', backgroundColor: '#111', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, marginBottom: 15, color: '#fff', fontFamily: 'sans-serif' },
  uploadButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#222', borderRadius: 20, padding: 12, marginBottom: 15 },
  uploadText: { color: '#fff', fontSize: 15 },
  signupButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', paddingVertical: 14, borderRadius: 12, marginTop: 10 },
  signupText: { color: '#000', fontWeight: '700', fontSize: 18 },
  bottomText: { textAlign: 'center', marginTop: 30, fontSize: 15, color: '#ccc', fontFamily: 'sans-serif' },
  signUpLink: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
