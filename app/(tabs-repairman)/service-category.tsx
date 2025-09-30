import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { collection, getDocs, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { db } from '../../firebaseConfig';

export default function RepairmanBookings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const auth = getAuth();

  const [bookings, setBookings] = useState<any[]>([]);
  const [selectedTab, setSelectedTab] = useState('All');

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        const q = query(collection(db, 'bookings'), where('repairmanId', '==', uid));
        const snap = await getDocs(q);
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setBookings(data);
      } catch (err) {
        console.log('Error fetching bookings:', err);
      }
    };
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter((b) => {
    if (selectedTab === 'All') return true;
    if (selectedTab === 'Pending') return b.status === 'Pending';
    if (selectedTab === 'On-going') return b.status === 'On-going';
    if (selectedTab === 'Completed') return b.status === 'Completed';
    if (selectedTab === 'Cancelled') return b.status === 'Cancelled';
    return true;
  });

  const tabs = ['All', 'Pending', 'On-going', 'Completed', 'Cancelled'];

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>My Bookings</Text>
        <TouchableOpacity>
          <Ionicons name="chevron-down" size={20} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabRow}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabItem, selectedTab === tab && styles.activeTab]}
            onPress={() => setSelectedTab(tab)}
          >
            <Text style={selectedTab === tab ? styles.activeTabText : styles.tabText}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.bookingCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bookingName}>{item.customerName || 'Customer'}</Text>
              <Text style={styles.bookingStatus}>{item.status}</Text>
            </View>
            <TouchableOpacity>
              <Text style={styles.detailsText}>View Details &gt;</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 10 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  header: { fontSize: 18, fontWeight: 'bold' },
  tabRow: { flexDirection: 'row', marginBottom: 10 },
  tabItem: { paddingVertical: 6, paddingHorizontal: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 5, marginRight: 5 },
  tabText: { fontSize: 14, color: '#555' },
  activeTab: { borderColor: '#8a2be2' },
  activeTabText: { fontSize: 14, color: '#000', fontWeight: 'bold' },
  bookingCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: 12 },
  bookingName: { fontWeight: 'bold', fontSize: 14 },
  bookingStatus: { fontSize: 12, color: '#555' },
  detailsText: { fontSize: 12, color: '#007bff' },
});
