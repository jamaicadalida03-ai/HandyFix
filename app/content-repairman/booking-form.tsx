import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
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
  location?: string;
  rating?: number;
  availability?: string;
  description?: string;
  photoURL?: string;
  portfolio?: string[];
  feedback?: { id: number; name: string; rating: number; comment: string }[];
};

export default function BookingForm() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { service } = useLocalSearchParams<{ service: string }>();
  const parsedService: ServiceItem = service
    ? JSON.parse(service)
    : { id: '', name: '', category: '' };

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
    name: parsedService.name || 'Unknown',
    photoURL: parsedService.photoURL || 'https://source.unsplash.com/150x150/?person',
    location: parsedService.location || 'Unknown',
    serviceType: parsedService.category || 'General',
    rating: parsedService.rating || 0,
    availability: parsedService.availability || 'Mon–Sat 8:00–17:00',
    description: parsedService.description || 'No description available.',
    portfolio: parsedService.portfolio || [],
    feedback: parsedService.feedback || [],
  };

  const serviceOptions = ['General Repair', 'Cleaning', 'Replacement', 'Other'];
  const timeOptions = [
    '08:00',
    '09:00',
    '10:00',
    '11:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
  ];

  // fetch customer info from Firestore (addresses, numbers, name)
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
          setCustomerNumber(contactFallback(nums, data.phone));
          setCustomerName(data.name || '');
        }
      } catch (err) {
        console.log('Error fetching user:', err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const contactFallback = (nums: string[], phone?: string) => {
    if (nums.length > 0) return nums[0];
    if (phone) return phone;
    return '';
  };

  // image picker
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
    });
    if (!result.canceled) {
      setImageUris([...imageUris, ...(result.assets?.map((a) => a.uri) || [])]);
    }
  };

  // date picker
  const handleDateChange = (event: any, date?: Date) => {
    setShowCalendar(false);
    if (date) setSelectedDate(date);
  };

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top + 10 }]}>
      {/* Repairman Summary */}
      <View style={styles.repairmanCard}>
        <Image source={{ uri: repairman.photoURL }} style={styles.repairmanImage} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.repairmanName}>{repairman.name}</Text>
          <Text style={styles.repairmanService}>{repairman.serviceType}</Text>
          <Text style={styles.repairmanLocation}>{repairman.location}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={{ marginLeft: 5 }}>{repairman.rating.toFixed(1)}</Text>
          </View>
          <Text style={{ fontSize: 12, color: '#555' }}>{repairman.availability}</Text>
        </View>
      </View>

      {/* Booking Form */}
      <View style={{ padding: 15 }}>
        {/* Service Type */}
        <TouchableOpacity
          style={styles.input}
          onPress={() => setShowServiceDropdown(!showServiceDropdown)}
        >
          <Text>{serviceType}</Text>
          <Ionicons name="chevron-down" size={18} />
        </TouchableOpacity>
        {showServiceDropdown &&
          serviceOptions.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={styles.dropdownItem}
              onPress={() => {
                setServiceType(opt);
                setShowServiceDropdown(false);
              }}
            >
              <Text>{opt}</Text>
            </TouchableOpacity>
          ))}

        {/* Date Picker */}
        <TouchableOpacity style={styles.input} onPress={() => setShowCalendar(true)}>
          <Text>{selectedDate ? selectedDate.toDateString() : 'Select Date'}</Text>
        </TouchableOpacity>
        {showCalendar && (
          <DateTimePicker
            value={selectedDate || new Date()}
            mode="date"
            display="default"
            onChange={handleDateChange}
          />
        )}

        {/* Time Picker */}
        <TouchableOpacity style={styles.input} onPress={() => setModalVisible(true)}>
          <Text>{selectedTime || 'Select Time'}</Text>
        </TouchableOpacity>
        <Modal transparent visible={modalVisible} animationType="fade">
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                {timeOptions.map((time) => (
                  <TouchableOpacity
                    key={time}
                    style={styles.modalItem}
                    onPress={() => {
                      setSelectedTime(time);
                      setModalVisible(false);
                    }}
                  >
                    <Text>{time}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Address & Number */}
        <TextInput
          style={styles.input}
          placeholder="Address"
          value={customerAddress}
          onChangeText={setCustomerAddress}
        />
        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          keyboardType="phone-pad"
          value={customerNumber}
          onChangeText={setCustomerNumber}
        />

        {/* Description */}
        <TextInput
          style={[styles.input, { height: 80 }]}
          placeholder="Description"
          multiline
          value={description}
          onChangeText={setDescription}
        />

        {/* Image Picker */}
        <TouchableOpacity style={styles.imagePickerBtn} onPress={pickImage}>
          <Text style={{ color: '#fff' }}>Add Images</Text>
        </TouchableOpacity>
        <FlatList
          data={imageUris}
          horizontal
          renderItem={({ item }) => <Image source={{ uri: item }} style={styles.previewImage} />}
          keyExtractor={(uri, idx) => idx.toString()}
        />

        {/* Submit Button */}
        <TouchableOpacity style={styles.submitBtn}>
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>Book Now</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  repairmanCard: { flexDirection: 'row', padding: 15, backgroundColor: '#f5f5f5', borderRadius: 8, margin: 10 },
  repairmanImage: { width: 70, height: 190, borderRadius: 35, backgroundColor: '#ccc' },
  repairmanName: { fontSize: 16, fontWeight: 'bold' },
  repairmanService: { fontSize: 14, color: '#555' },
  repairmanLocation: { fontSize: 12, color: '#777' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownItem: { padding: 10, backgroundColor: '#eee', marginBottom: 5, borderRadius: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', borderRadius: 8, width: '80%', padding: 10 },
  modalItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  imagePickerBtn: { backgroundColor: '#007bff', padding: 10, borderRadius: 5, marginTop: 10, alignItems: 'center' },
  previewImage: { width: 80, height: 80, borderRadius: 5, marginRight: 10, marginTop: 10 },
  submitBtn: { backgroundColor: '#28a745', padding: 15, borderRadius: 5, marginTop: 20, alignItems: 'center' },
});
