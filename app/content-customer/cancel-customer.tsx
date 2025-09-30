import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth, db } from '../../firebaseConfig';

interface Booking {
  id: string;
  service: string;
  repairmanName: string;
  status: 'Cancelled';
  date: string;
}

export default function CancelledBookingsPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const fetchBookings = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const snap = await getDocs(collection(db, 'bookings'));
      const cancelledBookings: Booking[] = [];
      snap.forEach((docu) => {
        const data = docu.data() as any;
        if (data.customerId === uid && data.status === 'Cancelled') {
          cancelledBookings.push({ id: docu.id, ...data });
        }
      });
      setBookings(cancelledBookings);
    };
    fetchBookings();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#fff', paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <ScrollView contentContainerStyle={{ padding: 15 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 15 }}>
          <Ionicons name="arrow-back" size={28} color="#000000ff" />
        </TouchableOpacity>

        <Text style={styles.title}>Cancelled Bookings</Text>

        {bookings.length === 0 ? (
          <Text style={styles.emptyText}>No cancelled bookings</Text>
        ) : (
          bookings.map((b) => (
            <View key={b.id} style={styles.bookingCard}>
              <Text style={styles.service}>{b.service}</Text>
              <Text style={styles.repairman}>Repairman: {b.repairmanName}</Text>
              <Text style={styles.date}>Date: {b.date}</Text>
              <Text style={styles.cancelledText}>Cancelled</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, color: '#222' },
  emptyText: { textAlign: 'center', color: '#555', marginTop: 50 },
  bookingCard: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },
  service: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  repairman: { fontSize: 14, marginBottom: 3 },
  date: { fontSize: 12, color: '#555' },
  cancelledText: { color: '#F44336', fontWeight: 'bold', marginTop: 5 },
});
