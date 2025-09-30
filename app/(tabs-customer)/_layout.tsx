import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();

  return (
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              height: 64,
              paddingBottom: insets.bottom > 0 ? insets.bottom - 13 : 13,
              paddingTop: 5,
              backgroundColor: '#000000ff',
              borderTopColor: '#ccc',
            },
          }}
        >
          <Tabs.Screen
            name="home"
            options={{
              title: 'Home',
              tabBarIcon: ({ color }) => (
                <Ionicons name="home" size={28} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="service-category"
            options={{
              title: 'Services',
              tabBarIcon: ({ color }) => (
                <Ionicons name="construct" size={28} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="chat"
            options={{
              title: 'Chat',
              tabBarIcon: ({ color }) => (
                <Ionicons name="chatbubbles" size={28} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: 'Profile',
              tabBarIcon: ({ color }) => (
                <Ionicons name="person" size={28} color={color} />
              ),
            }}
          />
        </Tabs>
      </SafeAreaView>
  );
}
