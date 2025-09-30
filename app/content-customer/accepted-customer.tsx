import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, doc, getDocs, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth, db } from '../../firebaseConfig';

interface Booking {
  id: string;
  service: string;
  repairmanName: string;
  status: 'Accepted' | 'Completed';
  date: string;
  feedback?: { rating: number; comment: string };
}

export default function AcceptedBookingsPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [feedbacks, setFeedbacks] = useState<{ [id: string]: { rating: number; comment: string } }>({});

  useEffect(() => {
    const fetchBookings = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const snap = await getDocs(collection(db, 'bookings'));
      const acceptedBookings: Booking[] = [];
      snap.forEach((docu) => {
        const data = docu.data() as any;
        if (data.customerId === uid && data.status === 'Accepted') {
          acceptedBookings.push({ id: docu.id, ...data });
        }
      });
      setBookings(acceptedBookings);
    };
    fetchBookings();
  }, []);

  const handleMarkComplete = async (id: string) => {
    const fb = feedbacks[id];
    if (!fb || fb.rating <= 0) {
      Alert.alert('Feedback Required', 'Please provide a rating before marking as complete.');
      return;
    }

    const docRef = doc(db, 'bookings', id);
    await updateDoc(docRef, { status: 'Completed', feedback: fb });
    setBookings((prev) => prev.filter((b) => b.id !== id));
    Alert.alert('Success', 'Booking marked as completed and feedback submitted!');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={{ padding: 15, paddingBottom: insets.bottom + 20 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 15 }}>
          <Ionicons name="arrow-back" size={28} color="#000000ff" />
        </TouchableOpacity>

        <Text style={styles.title}>Accepted Bookings</Text>

        {bookings.length === 0 ? (
          <Text style={styles.emptyText}>No accepted bookings</Text>
        ) : (
          bookings.map((b) => (
            <View key={b.id} style={styles.bookingCard}>
              <Text style={styles.service}>{b.service}</Text>
              <Text style={styles.repairman}>Repairman: {b.repairmanName}</Text>
              <Text style={styles.date}>Date: {b.date}</Text>

              <Text style={styles.feedbackTitle}>Feedback:</Text>
              <TextInput
                style={styles.input}
                placeholder="Your comments..."
                multiline
                onChangeText={(text) =>
                  setFeedbacks((prev) => ({
                    ...prev,
                    [b.id]: { ...prev[b.id], comment: text, rating: prev[b.id]?.rating || 0 },
                  }))
                }
                value={feedbacks[b.id]?.comment || ''}
              />
              <TextInput
                style={styles.input}
                placeholder="Rating (1-5)"
                keyboardType="numeric"
                onChangeText={(text) =>
                  setFeedbacks((prev) => ({
                    ...prev,
                    [b.id]: { ...prev[b.id], rating: Number(text), comment: prev[b.id]?.comment || '' },
                  }))
                }
                value={feedbacks[b.id]?.rating?.toString() || ''}
              />

              <TouchableOpacity style={styles.completeButton} onPress={() => handleMarkComplete(b.id)}>
                <Text style={styles.completeButtonText}>Mark as Complete</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, color: '#000000ff' },

  emptyText: { textAlign: 'center', color: '#555', marginTop: 50 },

  bookingCard: {
    backgroundColor: '#fdfdfd',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#BBDEFB',
    elevation: 2,
  },
  service: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, color: '#1976D2' },
  repairman: { fontSize: 14, marginBottom: 3, color: '#333' },
  date: { fontSize: 12, color: '#555', marginBottom: 10 },
  feedbackTitle: { fontWeight: 'bold', marginTop: 10, color: '#1976D2' },

  input: {
    borderWidth: 1,
    borderColor: '#BBDEFB',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#fff',
    color: '#000',
  },

  completeButton: { backgroundColor: '#4CAF50', padding: 12, borderRadius: 8, marginTop: 10 },
  completeButtonText: { color: '#fff', textAlign: 'center', fontWeight: 'bold' },
});
