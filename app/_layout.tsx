import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { Stack } from 'expo-router';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, getFirestore } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';
import { auth } from '../firebaseConfig';

export const unstable_settings = {
  anchor: '/(tabs-customer)',
};

type UserData = {
  role: 'Customer' | 'Repairman';
  isVerified?: boolean;
  isApproved?: boolean;
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);

  const db = getFirestore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setUserData(null);
        setLoading(false);
        return;
      }

      setUser(firebaseUser);

      try {
        const docRef = doc(db, 'users', firebaseUser.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data() as UserData;

          const normalizedData: UserData = {
            role: data.role,
            isVerified: data.isVerified ?? false,
            isApproved: data.isApproved ?? false,
          };

          setUserData(normalizedData);
        } else {
          setUserData(null);
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
        setUserData(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#fff',
        }}
      >
        <ActivityIndicator size="large" color="#0077b6" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'none', 
        }}
      >
        {!user && <Stack.Screen name="/" />}
        {user && userData?.role === 'Customer' && !userData.isVerified && (
          <Stack.Screen name="/verify" />
        )}
        {user && userData?.role === 'Repairman' && !userData.isApproved && (
          <Stack.Screen name="/review" />
        )}
        {user &&
          ((userData?.role === 'Customer' && userData.isVerified) ||
            (userData?.role === 'Repairman' && userData.isApproved)) && (
            <Stack.Screen
              name={
                userData.role === 'Customer'
                  ? '/(tabs-customer)'
                  : '/(tabs-repairman)'
              }
            />
          )}
      </Stack>
    </ThemeProvider>
  );
}
