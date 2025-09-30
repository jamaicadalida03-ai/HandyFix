import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where
} from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth, db } from '../../firebaseConfig';

const { width } = Dimensions.get('window');

interface Repairman {
  id: string;
  name: string;
  photoURL?: string;
  serviceCategories: string[];
  rating: number;
  location: { latitude: number; longitude: number };
  distance: number;
}

interface Booking {
  id: string;
  status: 'Pending' | 'Ongoing' | 'Completed' | 'Cancelled';
  repairmanName: string;
  service: string;
  date: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: any;
}

type Category = {
  id: string;
  name: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  destination: string;
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [recommended, setRecommended] = useState<Repairman[]>([]);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Repairman[]>([]);
  const [customerLocation, setCustomerLocation] = useState({ latitude: 0, longitude: 0 });
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredRepairmen, setFilteredRepairmen] = useState<Repairman[]>([]);
  const [noSearchFound, setNoSearchFound] = useState(false);
  const carouselRef = useRef<ScrollView>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);

  const categories: Category[] = [
    { id: 'appliances', name: 'Appliances', icon: 'construct-outline', destination: '/service-category' },
    { id: 'plumbing', name: 'Plumbing', icon: 'water-outline', destination: '/service-category' },
    { id: 'electrical', name: 'Electrical', icon: 'flash-outline', destination: '/service-category' },
    { id: 'devices', name: 'Devices', icon: 'phone-portrait-outline', destination: '/service-category' },
  ];

  const carouselImages = [
    'https://source.unsplash.com/400x200/?tools',
    'https://source.unsplash.com/400x200/?repair',
    'https://source.unsplash.com/400x200/?plumber',
  ];

  const distanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (carouselIndex + 1) % carouselImages.length;
      setCarouselIndex(nextIndex);
      carouselRef.current?.scrollTo({ x: nextIndex * width, animated: true });
    }, 4000);
    return () => clearInterval(interval);
  }, [carouselIndex]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert('Exit App', 'Do you want to exit the app?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'OK', onPress: () => BackHandler.exitApp() },
      ]);
      return true;
    });
    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    (async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const userDocSnap = await getDoc(doc(db, 'users', uid));
      const data = userDocSnap.data();
      if (!data) return;

      if (data.location) {
        setCustomerLocation({
          latitude: data.location.latitude,
          longitude: data.location.longitude,
        });
      }

      setBookings(data.bookingHistory || []);

      const q = query(collection(db, 'users'), where('role', '==', 'Repairman'));
      const snap = await getDocs(q);
      const repairmenArr: Repairman[] = [];

      snap.forEach((docu) => {
        const d = docu.data() as any;
        if (!d.location) return;
        repairmenArr.push({
          id: docu.id,
          name: d.name,
          photoURL: d.photoURL,
          serviceCategories: d.serviceCategories || [],
          rating: d.rating || 0,
          location: { latitude: d.location.latitude, longitude: d.location.longitude },
          distance: distanceKm(
            customerLocation.latitude,
            customerLocation.longitude,
            d.location.latitude,
            d.location.longitude
          ),
        });
      });

      const sortedRepairmen = repairmenArr.sort((a, b) => {
        const aBooked = bookings.some((bkg) => bkg.repairmanName === a.name) ? 1 : 0;
        const bBooked = bookings.some((bkg) => bkg.repairmanName === b.name) ? 1 : 0;
        if (aBooked !== bBooked) return bBooked - aBooked;

        if (a.distance !== b.distance) return a.distance - b.distance;

        return b.rating - a.rating;
      });

      setRecommended(sortedRepairmen);
      setFilteredRepairmen(sortedRepairmen);

      const notifSnap = await getDocs(collection(db, 'notifications'));
      const notifs: Notification[] = [];
      notifSnap.forEach((docu) => notifs.push({ id: docu.id, ...(docu.data() as any) }));
      setNotifications(notifs);
    })();
  }, [customerLocation.latitude, customerLocation.longitude, bookings]);

  useEffect(() => {
    if (!search.trim()) {
      setSearchResults([]);
      setNoSearchFound(false);
      return;
    }

    const filtered = recommended.filter(
      (r) =>
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.serviceCategories.some((cat) => cat.toLowerCase().includes(search.toLowerCase()))
    );
    setSearchResults(filtered);
    setNoSearchFound(filtered.length === 0);
  }, [search, recommended]);

  const renderRecommendedCard = ({ item }: { item: Repairman }) => (
    <TouchableOpacity
      style={{
        backgroundColor: '#111',
        width: '45%',
        marginBottom: 20,
        borderRadius: 17,
        paddingVertical: 23,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
      }}
      onPress={() =>
        router.push({
          pathname: '/content-customer/booking-form',
          params: { service: JSON.stringify(item), category: item.serviceCategories[0] || '' },
        })
      }
    >
      <Image
        source={{ uri: item.photoURL || 'https://source.unsplash.com/100x100/?person' }}
        style={{ height: 100, width: 100, borderRadius: 50 }}
      />
      <Text style={{ marginTop: 10, fontWeight: '600', fontSize: 15, color: '#fff' }}>{item.name}</Text>
      <Text style={{ fontSize: 12, color: '#aaa', textAlign: 'center', marginTop: 5 }}>
        {item.serviceCategories.join(', ')}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#ffffffff' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={{ width: 125, height: 50, resizeMode: 'contain' }}
          />
        </View>

        <Pressable style={{ position: 'relative' }} onPress={() => router.push('//notifications-customer')}>
          <Ionicons name="notifications-outline" size={28} color="#000000ff" />
          {notifications.length > 0 && (
            <View style={{
              position: 'absolute',
              right: -2,
              top: -2,
              backgroundColor: '#D32F2F',
              width: 16,
              height: 16,
              borderRadius: 8,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Text style={{ color: '#fff', fontSize: 10 }}>{notifications.length}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 15, marginBottom: 10, position: 'relative' }}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search services or repairmen..."
          placeholderTextColor="#ffffffff"
          style={{
            backgroundColor: '#585858ff',
            borderRadius: 30,
            paddingHorizontal: 45,
            height: 50,
            fontSize: 16,
            borderWidth: 1,
            borderColor: '#333',
            color: '#fff'
          }}
        />
        <TouchableOpacity style={{ position: 'absolute', left: 30, top: 13 }}>
          <Ionicons name="search-outline" size={22} color="#fff" />
        </TouchableOpacity>

        {searchResults.length > 0 && (
          <View style={{
            position: 'absolute',
            top: 55,
            width: '100%',
            backgroundColor: '#111',
            borderColor: '#333',
            borderWidth: 1,
            borderRadius: 10,
            maxHeight: 200,
            zIndex: 999,
          }}>
            <ScrollView>
              {searchResults.map((r) => (
                <TouchableOpacity
                  key={r.id}
                  style={{ padding: 10, borderBottomWidth: 1, borderBottomColor: '#222' }}
                  onPress={() => router.push({ pathname: '/service-category', params: { id: r.id } })}
                >
                  <Text style={{ fontWeight: 'bold', color: '#fff' }}>{r.name}</Text>
                  <Text style={{ color: '#aaa' }}>{r.serviceCategories.join(', ')}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
        {noSearchFound && (
          <Text style={{ color: '#000000ff', marginTop: 5, fontWeight: '500', marginLeft: 30 }}>No results found</Text>
        )}
      </View>

      <ScrollView ref={carouselRef} horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ marginVertical: 5 }}>
        {carouselImages.map((img, idx) => (
          <Image key={idx} source={{ uri: img }} style={{ width: width - 30, height: 180, marginHorizontal: 15, borderRadius: 20 }} />
        ))}
      </ScrollView>

      <View style={{ paddingHorizontal: 15, marginBottom: 15 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#000000ff' }}>Service Categories</Text>
          <TouchableOpacity onPress={() => router.push('/service-category')}>
            <Text style={{ fontSize: 15, fontWeight: '500', color: '#5a5959ff' }}>See More</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={{
                backgroundColor: '#111',
                width: '45%',
                marginBottom: 20,
                borderRadius: 17,
                paddingVertical: 23,
                justifyContent: 'center',
                alignItems: 'center',
                elevation: 2,
              }}
              onPress={() => router.push(`/service-category?category=${encodeURIComponent(cat.name)}`)}
            >
              <Ionicons name={cat.icon} size={25} color="#fff" />
              <Text style={{ marginTop: 10, fontWeight: '600', fontSize: 15, color: '#fff' }}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={{ paddingHorizontal: 15, marginBottom: 20 }}>
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#000000ff', marginBottom: 15 }}>Quick Bookings</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {['Pending', 'Ongoing', 'Completed', 'Cancelled'].map((status) => {
            const filtered = bookings.filter((b) => b.status === status);
            return (
              <TouchableOpacity
                key={status}
                style={{
                  backgroundColor: '#111',
                  width: '48%',
                  marginBottom: 15,
                  paddingVertical: 20,
                  borderRadius: 18,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#333',
                }}
                onPress={() => router.push({ pathname: '//booking-form', params: { status: status.toLowerCase() } })}
              >
                <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#fff' }}>{status}</Text>
                <Text style={{ fontSize: 14, color: '#aaa', marginTop: 5 }}>
                  {filtered.length} {filtered.length === 1 ? 'booking' : 'bookings'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={{ paddingHorizontal: 15, marginBottom: 30 }}>
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#000000ff', marginBottom: 17 }}>Recommended for You</Text>
        {filteredRepairmen.length === 0 ? (
          <Text style={{ fontSize: 16, color: '#aaa', textAlign: 'center', marginVertical: 20 }}>No results found</Text>
        ) : (
          <FlatList
            data={filteredRepairmen}
            renderItem={renderRecommendedCard}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 5 }}
            scrollEnabled={false}
          />
        )}
      </View>
    </ScrollView>
  );
}
