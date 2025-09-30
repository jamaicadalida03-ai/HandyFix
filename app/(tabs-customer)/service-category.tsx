import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type ServiceItem = {
  id: string;
  name: string;
  category: string;
  rating?: number;
  location?: string;
  availability?: string;       
  description?: string;
  photoURL?: string;
  portfolio?: string[];
  feedback?: { id: number; name: string; rating: number; comment: string }[];
};

const screenWidth = Dimensions.get('window').width;
const numColumns = 2;
const categories = ['All', 'Appliances', 'Electrical', 'Plumbing', 'Devices', 'Networking', 'Cleaning'];

const dummyData: ServiceItem[] = [
  { id: '1', name: 'Washing Machine Repair', category: 'Appliances', rating: 4.5, location: 'Manila', availability: 'Mon–Sat 8:00–17:00', description: 'Fast and reliable appliance repairs', photoURL: 'https://source.unsplash.com/150x150/?appliances', portfolio: ['https://source.unsplash.com/200x150/?tools'], feedback: [{id:1,name:'Alice',rating:5,comment:'Great service!'}] },
  { id: '2', name: 'Light Installation', category: 'Electrical', rating: 4.2, location: 'Cebu', availability: 'Mon–Fri 9:00–18:00', description: 'Professional lighting installation', photoURL: 'https://source.unsplash.com/150x150/?electric', portfolio: ['https://source.unsplash.com/200x150/?electric'], feedback: [{id:2,name:'Bob',rating:4,comment:'Good and fast.'}] },
  { id: '3', name: 'Pipe Fix', category: 'Plumbing', rating: 4.8, location: 'Davao', availability: 'Tue–Sat 8:00–16:00', description: 'Plumbing solutions', photoURL: 'https://source.unsplash.com/150x150/?plumbing', portfolio: ['https://source.unsplash.com/200x150/?pipes'], feedback: [{id:3,name:'Charlie',rating:5,comment:'Excellent work.'}] },
  { id: '4', name: 'Laptop Setup', category: 'Devices', rating: 4.0, location: 'Quezon City', availability: 'Mon–Fri 10:00–19:00', description: 'Laptop installation & setup', photoURL: 'https://source.unsplash.com/150x150/?laptop', portfolio: ['https://source.unsplash.com/200x150/?laptop'], feedback: [{id:4,name:'Dana',rating:4,comment:'Good setup.'}] },
  { id: '5', name: 'Aircon Cleaning', category: 'Appliances', rating: 4.7, location: 'Manila', availability: 'Mon–Sat 8:00–17:00', description: 'Thorough aircon cleaning', photoURL: 'https://source.unsplash.com/150x150/?aircon', portfolio: ['https://source.unsplash.com/200x150/?aircon'], feedback: [{id:5,name:'Eve',rating:5,comment:'Very satisfied.'}] },
  { id: '6', name: 'Fan Repair', category: 'Electrical', rating: 4.3, location: 'Cebu', availability: 'Mon–Fri 9:00–18:00', description: 'Fan maintenance & repair', photoURL: 'https://source.unsplash.com/150x150/?fan', portfolio: ['https://source.unsplash.com/200x150/?fan'], feedback: [{id:6,name:'Frank',rating:4,comment:'Works well.'}] },
];

export default function ServiceCategory() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const scrollRef = useRef<ScrollView>(null);
  useEffect(() => {
    if (params.category) {
      const category = Array.isArray(params.category) ? params.category[0] : params.category;
      setSelectedCategory(category);
    }
  }, [params.category]);

  const filteredData =
    selectedCategory === 'All'
      ? dummyData
      : dummyData.filter((item) => item.category === selectedCategory);

  const renderCard = ({ item }: { item: ServiceItem }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push(
          `/content-customer/booking-form?service=${encodeURIComponent(JSON.stringify(item))}`
        )
      }
    >
      <View style={styles.cardImage}>
        <Text style={{ textAlign: 'center', color: '#999' }}>Image</Text>
      </View>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardCategory}>{item.category}</Text>
      {item.rating && (
        <View style={styles.cardInfo}>
          <Ionicons name="star" size={14} color="#333" />
          <Text style={styles.infoText}>{item.rating.toFixed(1)}</Text>
        </View>
      )}
      {item.location && (
        <View style={styles.cardInfo}>
          <Ionicons name="location-outline" size={14} color="#555" />
          <Text style={styles.infoText}>{item.location}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const ListHeader = () => (
    <View>
      <ImageBackground
        source={{ uri: 'https://via.placeholder.com/400x150' }}
        style={styles.banner}
        imageStyle={{ borderRadius: 8 }}
      >
        <View style={styles.bannerTextContainer}>
          <Text style={styles.bannerText}>Service Categories</Text>
        </View>
      </ImageBackground>

      <ScrollView
        ref={scrollRef} 
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsContainer}
        contentContainerStyle={{ paddingHorizontal: 10 }}
      >
        {categories.map((cat, index) => (
          <TouchableOpacity
            key={cat}
            style={[styles.tabItem, selectedCategory === cat && styles.activeTab]}
            onPress={() => {
              setSelectedCategory(cat);

              scrollRef.current?.scrollTo({ x: index * 100 - 20, animated: true });
            }}
          >
            <Text style={[styles.tabText, selectedCategory === cat && styles.activeTabText]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <FlatList
        data={filteredData}
        renderItem={renderCard}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 10, marginBottom: 15 }}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { 
    width: '100%', 
    height: 200, 
    marginTop: 5, 
    marginBottom: 20,
    justifyContent: 'flex-start', 
  },
  bannerTextContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 8,
  },
  bannerText: { fontSize: 22, fontWeight: 'bold', color: '#111', textAlign: 'center' },

  tabsContainer: { marginBottom: 20 },
  tabItem: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#bbb',
    marginRight: 10,
  },
  activeTab: { backgroundColor: '#111', borderColor: '#111' },
  tabText: { color: '#111' },
  activeTabText: { color: '#fff' },

  card: {
    backgroundColor: '#fff',
    width: (screenWidth - 37) / 2,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 5,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 0.5,
    borderColor: '#ddd',
  },
  cardImage: {
    height: 180,
    justifyContent: 'flex-end',
    backgroundColor: '#f5f5f5',
  },
  cardTitle: { 
    fontSize: 14, 
    fontWeight: '700', 
    paddingHorizontal: 8, 
    paddingTop: 7,
    paddingBottom: 4,
    color: '#111',
  },
  cardCategory: { 
    fontSize: 12, 
    color: '#555', 
    paddingHorizontal: 8, 
    marginBottom: 1 
  },
  cardInfo: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 8, 
    marginBottom: 8, 
    marginTop: 5
  },
  infoText: { fontSize: 12, marginLeft: 5, color: '#333' },
});
