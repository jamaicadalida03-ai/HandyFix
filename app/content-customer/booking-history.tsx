import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

type BookingItem = {
  id: string;
  serviceName: string;
  repairman: string;
  date: string;
  time: string;
  status: 'Completed' | 'Rated' | 'Cancelled';
  rating?: number;
};

export default function BookHistory({ bookings }: { bookings: BookingItem[] }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<'Completed' | 'Rated' | 'Cancelled'>('Completed');

  const filteredBookings = bookings.filter((b) => b.status === selectedTab);

  const renderItem = ({ item }: { item: BookingItem }) => (
    <View style={styles.bookingCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.serviceName}>{item.serviceName}</Text>
        <Text style={styles.repairman}>Repairman: {item.repairman}</Text>
        <Text style={styles.dateTime}>
          {item.date} | {item.time}
        </Text>
        {item.status === 'Rated' && item.rating && (
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={{ marginLeft: 5, fontWeight: '500' }}>{item.rating.toFixed(1)}</Text>
          </View>
        )}
      </View>
      <View style={{ justifyContent: 'center', alignItems: 'center' }}>
        <Text
          style={[
            styles.status,
            item.status === 'Completed'
              ? { color: '#28a745' }
              : item.status === 'Rated'
              ? { color: '#007bff' }
              : { color: '#dc3545' },
          ]}
        >
          {item.status}
        </Text>
        <MaterialIcons
          name="keyboard-arrow-right"
          size={28}
          color="#555"
          style={{ marginTop: 5 }}
        />
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#00796B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking History</Text>
      </View>

      <View style={styles.tabsContainer}>
        {(['Completed', 'Rated', 'Cancelled'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabItem, selectedTab === tab && styles.activeTab]}
            onPress={() => setSelectedTab(tab)}
          >
            <Text style={[styles.tabText, selectedTab === tab && styles.activeTabText]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredBookings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={{ color: '#777', fontSize: 16 }}>No bookings yet.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredBookings}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: { marginRight: 10 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },

  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 10,
    marginHorizontal: 10,
  },
  tabItem: {
    paddingVertical: 8,
    paddingHorizontal: 25,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  activeTab: { backgroundColor: '#00796B', borderColor: '#00796B' },
  tabText: { color: '#000', fontWeight: '500' },
  activeTabText: { color: '#fff' },

  bookingCard: {
    backgroundColor: '#fff',
    padding: 15,
    marginVertical: 6,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  serviceName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  repairman: { fontSize: 14, color: '#555', marginTop: 2 },
  dateTime: { fontSize: 12, color: '#777', marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  status: { fontWeight: 'bold', fontSize: 14 },

  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
});
