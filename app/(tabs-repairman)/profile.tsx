import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { getAuth, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../../firebaseConfig";

export default function ProfileScreen() {
  const router = useRouter();
  const auth = getAuth();
  const user = auth.currentUser;

  const [profile, setProfile] = useState({
    name: "Lorem Ipsum",
    email: "lorem@example.com",
    photoURL: "",
  });

  useEffect(() => {
    (async () => {
      if (!user) return;
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        setProfile((prev) => ({ ...prev, ...snap.data() }));
      }
    })();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace("/"); 
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 10 }}>
        {/* HEADER */}
        <View style={styles.header}>
          <Image
            source={{
              uri:
                profile.photoURL ||
                "https://source.unsplash.com/100x100/?person",
            }}
            style={styles.avatar}
          />
          <TouchableOpacity onPress={() => router.push("//edit-profile-customer")}>
            <Text style={styles.name}>{profile.name}</Text>
          </TouchableOpacity>
          <Text style={styles.email}>{profile.email}</Text>
        </View>

        {/* BOOKINGS SECTION */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>My Bookings</Text>
          <View style={styles.bookingRow}>
            <TouchableOpacity
              style={styles.bookingItem}
              onPress={() => router.push("//pending-customer")}
            >
              <Ionicons name="time-outline" size={22} color="#00796B" />
              <Text style={styles.bookingText}>Pending</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bookingItem}
              onPress={() => router.push("//accepted-customer")}
            >
              <Ionicons
                name="checkmark-done-circle-outline"
                size={22}
                color="#00796B"
              />
              <Text style={styles.bookingText}>Accepted</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bookingItem}
              onPress={() => router.push("//cancel-customer")}
            >
              <Ionicons name="close-circle-outline" size={22} color="#D32F2F" />
              <Text style={styles.bookingText}>Cancelled</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.bookingItem}
              onPress={() => router.push("//rate-customer")}
            >
              <FontAwesome5 name="star" size={20} color="#FBC02D" />
              <Text style={styles.bookingText}>Rate</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* MENU SECTION */}
        <View style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>Booking History</Text>
            <MaterialIcons name="keyboard-arrow-right" size={24} color="#555" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>Help Center</Text>
            <MaterialIcons name="keyboard-arrow-right" size={24} color="#555" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>About</Text>
            <MaterialIcons name="keyboard-arrow-right" size={24} color="#555" />
          </TouchableOpacity>

          {/* LOG OUT */}
          <TouchableOpacity style={styles.logoutItem} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },

  header: {
    alignItems: "center",
    paddingVertical: 20,
    marginTop: 5, // small gap at the top
    backgroundColor: "#fff",
  },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 10 },
  name: { fontSize: 20, fontWeight: "bold", color: "#333" },
  email: { fontSize: 14, color: "#777" },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 10,
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 15, color: "#333" },
  bookingRow: { flexDirection: "row", justifyContent: "space-around" },
  bookingItem: { alignItems: "center" },
  bookingText: { fontSize: 13, marginTop: 5, color: "#444" },

  menuCard: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 10,
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  menuText: { fontSize: 15, color: "#333" },
  logoutItem: { padding: 18, justifyContent: "center", alignItems: "flex-start" },
  logoutText: { fontSize: 15, fontWeight: "600", color: "#D32F2F" },
});
