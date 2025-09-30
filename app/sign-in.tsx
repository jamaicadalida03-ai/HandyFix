import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  User,
} from 'firebase/auth';
import { doc, getDoc, getFirestore, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth } from '../firebaseConfig';

export default function SignInScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const db = getFirestore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setLoading(true);
        await handleUserCheck(user);
      }
    });
    return unsubscribe;
  }, []);

  const handleUserCheck = async (user: User) => {
    try {
      const userRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(userRef);
      if (!docSnap.exists()) {
        Alert.alert('Error', 'User record not found. Please sign up first.');
        auth.signOut();
        setLoading(false);
        return;
      }

      const data = docSnap.data() as {
        role: 'Customer' | 'Repairman';
        isVerified: boolean;
        isApproved?: boolean;
      };

      if (user.emailVerified && data.role === 'Customer' && !data.isVerified) {
        await updateDoc(userRef, { isVerified: true });
        data.isVerified = true;
      }

      if (data.role === 'Customer') {
        router.replace(data.isVerified ? '/(tabs-customer)/home' : '/verify');
      } else if (data.role === 'Repairman') {
        router.replace(data.isApproved ? '/(tabs-repairman)/home' : '/review');
      } else {
        Alert.alert('Error', 'Unknown user role.');
        auth.signOut();
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      await handleUserCheck(userCred.user);
    } catch (err: any) {
      Alert.alert('Sign In Failed', err.message);
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#000' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: 25,
            paddingTop: insets.top,
            paddingBottom: insets.bottom + 20,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', marginBottom: 8 }}>
            <Ionicons name="construct-outline" size={79} color="#fff" />
          </View>

          <Text style={styles.title}>Book Your Repairman</Text>
          <Text style={styles.subtitle}>Sign in to schedule a service</Text>

          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={22} color="#fff" style={styles.icon} />
            <TextInput
              placeholder="Email"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#888"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={22} color="#fff" style={styles.icon} />
            <TextInput
              placeholder="Password"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholderTextColor="#888"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color="#fff"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.signInButton} onPress={handleSignIn}>
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>

          <Text style={styles.bottomText}>
            Don't have an account?{' '}
            <Text style={styles.signUpLink} onPress={() => router.push('/sign-up')}>
              Sign up!
            </Text>
          </Text>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 34,
    fontWeight: '900',
    textAlign: 'center',
    color: '#fff',
    marginBottom: 4,
    fontFamily: 'sans-serif-condensed',
  },
  subtitle: {
    fontSize: 17,
    textAlign: 'center',
    color: '#ccc',
    marginBottom: 30,
    fontWeight: '400',
    fontFamily: 'sans-serif-light',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#555',
    backgroundColor: '#111',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  icon: { marginRight: 8 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#fff',
    fontFamily: 'sans-serif',
  },
  signInButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 15,
  },
  buttonText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 18,
    fontFamily: 'sans-serif-medium',
  },
  bottomText: {
    textAlign: 'center',
    marginTop: 30,
    fontSize: 15,
    color: '#ccc',
    fontFamily: 'sans-serif',
  },
  signUpLink: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
