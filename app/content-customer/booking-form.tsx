import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  BackHandler,
  Dimensions,
  FlatList,
  Image,
  Keyboard, Linking, Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { db } from '../../firebaseConfig';

type ServiceItem = {
  id: string;
  name: string;
  category: string;
  location: string;
  rating: number;
  price?: number;
  photoURL?: string;
};

export default function BookingForm() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { service } = useLocalSearchParams<{ service: string }>();
  const parsedService: ServiceItem = service
    ? JSON.parse(service)
    : { id: '', name: '', category: ''};

  const [modalVisible, setModalVisible] = useState(false);
  const [addressModal, setAddressModal] = useState(false);
  const [numberModal, setNumberModal] = useState(false);
  const [serviceType, setServiceType] = useState('General Repair');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [customerAddress, setCustomerAddress] = useState<string>('');
  const [customerNumber, setCustomerNumber] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [description, setDescription] = useState('');
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [showServiceDropdown, setShowServiceDropdown] = useState(false);
  const [customerAddresses, setCustomerAddresses] = useState<string[]>([]);
  const [customerNumbers, setCustomerNumbers] = useState<string[]>([]);

  const auth = getAuth();

  const repairman = {
    name: parsedService.name || 'Washing Machine Repair',
    photoURL: 'https://source.unsplash.com/150x150/?person',
    location: 'Manila, Philippines',
    serviceType: parsedService.category || 'Device',
    rating: 4.5,
    availability: 'Mon–Sat 8:00–17:00',
    description:
      'Specializes in fast and reliable appliance repairs with a focus on customer satisfaction.',
    portfolio: [
      'https://source.unsplash.com/200x150/?tools',
      'https://source.unsplash.com/200x150/?repair',
      'https://source.unsplash.com/200x150/?appliances',
    ],
    feedback: [
      { id: 1, name: 'Alice', rating: 5, comment: 'Great service!' },
      { id: 2, name: 'Bob', rating: 4, comment: 'Good and fast.' },
    ],
  };

  const serviceOptions = ['General Repair', 'Cleaning', 'Replacement', 'Other'];
  const timeOptions = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        const userSnap = await getDoc(doc(db, 'users', uid));
        if (!mounted) return;
        if (userSnap.exists()) {
          const data = userSnap.data() as any;
          const addrs: string[] =
            Array.isArray(data.addresses) && data.addresses.length
              ? data.addresses
              : data.address
              ? [data.address]
              : [];
          const nums: string[] =
            Array.isArray(data.numbers) && data.numbers.length
              ? data.numbers
              : data.phone
              ? [data.phone]
              : data.contactNumbers
              ? data.contactNumbers
              : [];
          setCustomerAddresses(addrs);
          setCustomerNumbers(nums);
          setCustomerAddress(addrs[0] || data.currentAddress || '');
          setCustomerNumber(contactFallback(nums, data));
          setCustomerName(data.name || data.fullName || '');
        }
      } catch (err) {
        console.warn('Failed to fetch user data', err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  function contactFallback(nums: string[], data: any) {
    if (contactNumberFromParams()) return contactNumberFromParams();
    if (Array.isArray(nums) && nums.length) return nums[0];
    if (data?.phone) return data.phone;
    if (data?.contactNumber) return data.contactNumber;
    return '';
  }

  function contactNumberFromParams() {
    return (useLocalSearchParams() as any).contactNumber || (useLocalSearchParams() as any).contact;
  }

  useEffect(() => {
    const onBackPress = () => {
      if (addressModal) {
        setAddressModal(false);
        return true;
      }
      if (numberModal) {
        setNumberModal(false);
        return true;
      }
      if (showServiceDropdown) {
        setShowServiceDropdown(false);
        return true;
      }
      if (modalVisible) {
        setModalVisible(false);
        return true;
      }
      router.back();
      return true;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [addressModal, numberModal, showServiceDropdown, modalVisible, router]);

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsMultipleSelection: true,
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });
      if (!result.canceled) {
        const uris = result.assets.map((a) => a.uri);
        setImageUris((prev) => [...prev, ...uris]);
      }
    } catch (err) {
      console.warn('ImagePicker error', err);
    }
  };

  const removeImage = (uri: string) => {
    setImageUris((prev) => prev.filter((i) => i !== uri));
  };

  const calculatePrice = () => {
    let basePrice = 500;
    if (serviceType === 'Cleaning') basePrice = 300;
    if (serviceType === 'Replacement') basePrice = 700;
    if (serviceType === 'Other') basePrice = 400;
    if (customerAddress.includes('Quezon City')) basePrice += 100;
    if (customerAddress.includes('Manila')) basePrice += 50;
    return `₱${basePrice}`;
  };

  const [confirmationVisible, setConfirmationVisible] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);

  const handleBookingSubmit = async () => {
    try {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const amountInCentavos = parseInt(calculatePrice().replace(/[₱,]/g, '')) * 100;
      const response = await fetch('http://OUR_BACKEND_URL/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amountInCentavos, currency: 'PHP' }),
      });

      const paymentIntent = await response.json();

      const checkoutUrl =
        paymentIntent.data.attributes.next_action?.redirect?.checkout_url;

      if (!checkoutUrl) {
        alert('Failed to initiate payment. Try again.');
        return;
      }

      Linking.openURL(checkoutUrl);

      const bookingRef = doc(db, 'bookings', `${uid}_${Date.now()}`);
      await setDoc(bookingRef, {
        repairmanName: repairman.name,
        serviceType,
        date: selectedDate?.toDateString() || '',
        time: selectedTime || '',
        customerAddress,
        customerNumber,
        description,
        images: imageUris,
        paymentIntentId: paymentIntent.data.id,
        status: 'Pending Payment',
        createdAt: new Date(),
        price: calculatePrice(),
      });

      const ref = `REF${Math.floor(Math.random() * 1000000)}`;
      setReferenceNumber(ref);
      setModalVisible(false);
      setConfirmationVisible(true);

    } catch (err) {
      console.error(err);
      alert('Payment/Booking failed. Please try again.');
    }
  };

  const handleChat = () => {
    router.push({ pathname: '/chat', params: { name: repairman.name } });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', left: 16, top: 16 }}>
            <Ionicons name="arrow-back" size={28} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerText}>{repairman.serviceType}</Text>
        </View>

        <View style={styles.card}>
          <Image source={{ uri: repairman.photoURL }} style={styles.repairmanImage} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 10 }}>
            <Text style={[styles.repairmanName, { textAlign: 'left', marginRight: 8 }]}>{repairman.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {Array.from({ length: Math.round(repairman.rating) }).map((_, i) => (
                <Ionicons key={i} name="star" size={16} color="#000" style={{ marginRight: 2 }} />
              ))}
              <Text style={styles.ratingText}>{repairman.rating}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Service</Text>
              <Text style={styles.infoValue}>{repairman.serviceType}</Text>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Location</Text>
              <Text style={styles.infoValue}>{repairman.location}</Text>
            </View>
          </View>

          <View style={{ marginBottom: 10 }}>
            <Text style={{ fontSize: 13, color: '#000', fontWeight: '600' }}>Schedule</Text>
            <Text style={{ color: '#333', marginTop: 4 }}>{repairman.availability}</Text>
          </View>

          <View style={{ marginBottom: 10 }}>
            <Text style={{ fontSize: 13, color: '#000', fontWeight: '600' }}>Description</Text>
            <Text style={{ color: '#333', marginTop: 4 }}>{repairman.description}</Text>
          </View>

          <Text style={styles.sectionTitle}>Portfolio</Text>
          <FlatList
            horizontal
            data={repairman.portfolio}
            keyExtractor={(i, idx) => String(idx)}
            renderItem={({ item }) => <Image source={{ uri: item }} style={styles.portfolioImage} />}
            showsHorizontalScrollIndicator={false}
          />

          <Text style={styles.sectionTitle}>Customer Ratings</Text>
          {repairman.feedback.map((f) => (
            <View key={f.id} style={styles.feedbackCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Text style={{ fontWeight: '600', marginRight: 6 }}>{f.name}</Text>
                <View style={{ flexDirection: 'row' }}>
                  {Array.from({ length: f.rating }).map((_, i) => (
                    <Ionicons key={i} name="star" size={14} color="#000" />
                  ))}
                </View>
              </View>
              <Text style={{ color: '#333' }}>{f.comment}</Text>
            </View>
          ))}
        </View>
      </ScrollView>


      <View style={[styles.stickyButtons, { paddingBottom: insets.bottom }]}>
        <TouchableOpacity style={styles.stickyButton}>
          <Ionicons name="alert-circle-outline" size={24} color="#fff" />
          <Text style={styles.stickyButtonText}>Report</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.stickyButton} onPress={handleChat}>
          <Ionicons name="chatbubble-ellipses-outline" size={24} color="#fff" />
          <Text style={styles.stickyButtonText}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.stickyButton, { backgroundColor: '#000' }]}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="calendar-outline" size={24} color="#fff" />
          <Text style={styles.stickyButtonText}>Book Now</Text>
        </TouchableOpacity>
      </View>

<Modal visible={modalVisible} transparent animationType="slide">
  <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
    <View style={[centerStyles.overlay, { justifyContent: 'flex-start' }]}>
      <View style={[centerStyles.box, { width: '100%', height: '100%', borderRadius: 0, paddingTop: insets.top }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15, paddingHorizontal: 15, justifyContent: 'center' }}>
          <TouchableOpacity
            onPress={() => setModalVisible(false)}
            style={{ position: 'absolute', left: 15 }}
          >
            <Ionicons name="arrow-back" size={28} color="#000" />
          </TouchableOpacity>
          <Text style={{ fontSize: 20, fontWeight: '700', color: '#000', textAlign: 'center' }}>
            Booking {repairman.serviceType} Repair
          </Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 30 }}>
          <View style={{ position: 'relative', marginBottom: 12 }}>
            <TouchableOpacity
              style={styles.input}
              onPress={() => setShowServiceDropdown(!showServiceDropdown)}
            >
              <Text style={{ color: '#000' }}>{serviceType}</Text>
            </TouchableOpacity>
            {showServiceDropdown && (
              <View style={styles.dropdownOverlayAbsolute}>
                {serviceOptions.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={s === serviceType ? styles.dropdownItemActive : styles.dropdownItem}
                    onPress={() => {
                      setServiceType(s);
                      setShowServiceDropdown(false);
                    }}
                  >
                    <Text style={{ color: s === serviceType ? '#fff' : '#000' }}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.input} onPress={() => setShowCalendar(true)}>
            <Text>{selectedDate ? selectedDate.toDateString() : 'Select Date'}</Text>
          </TouchableOpacity>
          {showCalendar && (
            <DateTimePicker
              value={selectedDate || new Date()}
              mode="date"
              display="default"
              onChange={(e, date) => {
                setShowCalendar(false);
                if (date) setSelectedDate(date);
              }}
            />
          )}

          <View style={{ marginBottom: 12 }}>
            <Text style={{ fontWeight: '600', marginBottom: 6 }}>Select Time</Text>
            <FlatList
              horizontal
              data={timeOptions}
              keyExtractor={(t) => t}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.timeOption,
                    selectedTime === item && { backgroundColor: '#000' },
                  ]}
                  onPress={() => setSelectedTime(item)}
                >
                  <Text style={{ color: selectedTime === item ? '#fff' : '#000' }}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>

          <TouchableOpacity
            style={styles.input}
            onPress={() => setAddressModal(true)}
          >
            <Text style={{ color: '#000' }}>{customerAddress || 'Select Address'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.input}
            onPress={() => setNumberModal(true)}
          >
            <Text style={{ color: '#000' }}>{customerNumber || 'Select Number'}</Text>
          </TouchableOpacity>

          <View style={{ position: 'relative', marginBottom: 12 }}>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top', paddingRight: 40 }]}
              placeholder="Problem Description"
              value={description}
              onChangeText={setDescription}
              multiline
            />
            <TouchableOpacity
              style={{ position: 'absolute', right: 10, top: '40%' }}
              onPress={pickImage}
            >
              <Ionicons name="image-outline" size={24} color="#555" />
            </TouchableOpacity>
          </View>

          <ScrollView horizontal style={{ marginVertical: 8 }}>
            {imageUris.map((uri) => (
              <View key={uri} style={{ position: 'relative', marginRight: 8 }}>
                <Image source={{ uri }} style={{ width: 80, height: 80, borderRadius: 8 }} />
                <TouchableOpacity
                  style={{ position: 'absolute', top: -6, right: -6, backgroundColor: '#f00', borderRadius: 12, padding: 2 }}
                  onPress={() => removeImage(uri)}
                >
                  <Ionicons name="close" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          <View style={{ marginVertical: 12 }}>
            <Text style={{ fontWeight: '700' }}>Estimated Price: {calculatePrice()}</Text>
            <Text style={{ fontWeight: '700', marginTop: 4 }}>Payment Method: GCash</Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 }}>
            <TouchableOpacity
              style={[styles.stickyButton, { backgroundColor: '#aaa', flex: 0.45, justifyContent: 'center' }]}
              onPress={() => setModalVisible(false)}
            >
              <Text style={[styles.stickyButtonText, { color: '#fff', textAlign: 'center' }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.stickyButton, { backgroundColor: '#000', flex: 0.45, justifyContent: 'center' }]}
              onPress={handleBookingSubmit}
            >
              <Text style={[styles.stickyButtonText, { color: '#fff', textAlign: 'center' }]}>Confirm Booking</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  </TouchableWithoutFeedback>
</Modal>

<Modal visible={addressModal} transparent animationType="fade">
  <TouchableWithoutFeedback onPress={() => setAddressModal(false)}>
    <View style={centerStyles.overlay}>
      <View style={centerStyles.box}>
        <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 15, color: '#000' }}>
          Select Address
        </Text>
        <ScrollView>
          {customerAddresses.map((addr, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.dropdownItem}
              onPress={() => {
                setCustomerAddress(addr);
                setAddressModal(false);
              }}
            >
              <Text style={{ color: '#000' }}>{addr}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  </TouchableWithoutFeedback>
</Modal>

<Modal visible={numberModal} transparent animationType="fade">
  <TouchableWithoutFeedback onPress={() => setNumberModal(false)}>
    <View style={centerStyles.overlay}>
      <View style={centerStyles.box}>
        <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 15, color: '#000' }}>
          Select Contact Number
        </Text>
        <ScrollView>
          {customerNumbers.map((num, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.dropdownItem}
              onPress={() => {
                setCustomerNumber(num);
                setNumberModal(false);
              }}
            >
              <Text style={{ color: '#000' }}>{num}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  </TouchableWithoutFeedback>
</Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#ccc', alignItems: 'center' },
  headerText: { fontSize: 20, fontWeight: '700', color: '#000' },
  card: { padding: 15 },
  repairmanImage: { width: 100, height: 100, borderRadius: 12, marginBottom: 10 },
  repairmanName: { fontSize: 18, fontWeight: '700' },
  ratingText: { marginLeft: 4, fontWeight: '600' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  infoBox: { flex: 1 },
  infoLabel: { fontWeight: '600', fontSize: 12, color: '#555' },
  infoValue: { color: '#000' },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 10, marginBottom: 6 },
  portfolioImage: { width: 120, height: 80, borderRadius: 8, marginRight: 8 },
  feedbackCard: { padding: 8, borderWidth: 1, borderColor: '#eee', borderRadius: 8, marginBottom: 6 },
  stickyButtons: { flexDirection: 'row', justifyContent: 'space-around', padding: 12, borderTopWidth: 1, borderTopColor: '#ccc', backgroundColor: '#fff' },
  stickyButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#444', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 30 },
  stickyButtonText: { color: '#fff', fontWeight: '600', textAlign: 'center', marginLeft: 6 },
  input: { borderWidth: 1, borderColor: '#999', borderRadius: 8, padding: 12, backgroundColor: '#fff', marginBottom: 10 },
  dropdownOverlayAbsolute: { position: 'absolute', top: 48, width: '100%', zIndex: 999, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, backgroundColor: '#fff' },
  dropdownItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  dropdownItemActive: { padding: 12, backgroundColor: '#000', borderBottomWidth: 1, borderBottomColor: '#eee' },
  timeOption: { paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: '#999', borderRadius: 8, marginRight: 8 },
});

const centerStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  box: { width: Dimensions.get('window').width * 0.85, backgroundColor: '#fff', padding: 20, borderRadius: 12 },
});
