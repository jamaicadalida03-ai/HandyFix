import { useRouter } from 'expo-router';
import React from 'react';
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.coverWrap}>
        <Image
          source={require('../assets/images/repairman.png')} 
          style={styles.coverImage}
          resizeMode="cover"
        />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>HandyFix</Text>
        <Text style={styles.subtitle}>
          Book a trusted repairman or offer your services
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/sign-in')}
        >
          <Text style={styles.buttonText}>Sign In</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/sign-up')}
        >
          <Text style={styles.buttonText}>Create Account</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', 
    alignItems: 'center',
  },
  coverWrap: {
    width: '100%',
    height: 350,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 30,
    marginTop: 30,
  },
  title: {
    fontSize: 60,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 10,
    letterSpacing: 1.5,
    fontFamily: 'sans-serif-condensed', 
  },
  subtitle: {
    fontSize: 15,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 60,
    lineHeight: 25,
    fontFamily: 'sans-serif-light',
  },
  buttonContainer: {
    width: '80%',
  },
  button: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
    fontFamily: 'sans-serif-medium',
  },
});
