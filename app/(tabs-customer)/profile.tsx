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
        <View style={styles.header}>
          <Image
            source={{
              uri:
                profile.photoURL ||
                "https://source.unsplash.com/100x100/?portrait,blackandwhite",
            }}
            style={styles.avatar}
          />
          <View style={styles.nameRow}>
            <Text style={styles.name}>{profile.name}</Text>
            <TouchableOpacity
              style={styles.editIcon}
              onPress={() =>
                router.push("/content-customer/edit-profile-customer")
              }
            >
              <MaterialIcons name="edit" size={20} color="#000" />
            </TouchableOpacity>
          </View>
          <Text style={styles.email}>{profile.email}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>My Bookings</Text>
          <View style={styles.bookingRow}>
            <View style={styles.bookingItem}>
              <TouchableOpacity
                onPress={() => router.push("/content-customer/pending-customer")}
              >
                <Ionicons name="time-outline" size={28} color="#000" />
              </TouchableOpacity>
              <Text style={styles.bookingText}>Pending</Text>
            </View>

            <View style={styles.bookingItem}>
              <TouchableOpacity
                onPress={() =>
                  router.push("/content-customer/accepted-customer")
                }
              >
                <Ionicons
                  name="checkmark-done-circle-outline"
                  size={28}
                  color="#000"
                />
              </TouchableOpacity>
              <Text style={styles.bookingText}>Accepted</Text>
            </View>

            <View style={styles.bookingItem}>
              <TouchableOpacity
                onPress={() => router.push("/content-customer/cancel-customer")}
              >
                <Ionicons name="close-circle-outline" size={28} color="#000" />
              </TouchableOpacity>
              <Text style={styles.bookingText}>Cancelled</Text>
            </View>

            <View style={styles.bookingItem}>
              <TouchableOpacity
                onPress={() => router.push("/content-customer/rate-customer")}
              >
                <FontAwesome5 name="star" size={24} color="#000" />
              </TouchableOpacity>
              <Text style={styles.bookingText}>Rate</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuCard}>
          <View style={styles.menuItem}>
            <Text style={styles.menuText}>Booking History</Text>
            <TouchableOpacity
              onPress={() => router.push("/content-customer/booking-history")}
            >
              <MaterialIcons name="keyboard-arrow-right" size={26} color="#000" />
            </TouchableOpacity>
          </View>

          <View style={styles.menuItem}>
            <Text style={styles.menuText}>Help Center</Text>
            <TouchableOpacity
              onPress={() => router.push("/content-customer/help-center")}
            >
              <MaterialIcons name="keyboard-arrow-right" size={26} color="#000" />
            </TouchableOpacity>
          </View>

          <View style={styles.menuItem}>
            <Text style={styles.menuText}>About</Text>
            <TouchableOpacity
              onPress={() => router.push("/content-customer/about")}
            >
              <MaterialIcons name="keyboard-arrow-right" size={26} color="#000" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutItem} onPress={handleLogout}>
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: {
    alignItems: "center",
    paddingVertical: 20,
    marginTop: 5,
    backgroundColor: "#fff",
  },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 10 },
  nameRow: { flexDirection: "row", alignItems: "center", marginBottom: 3 },
  name: { fontSize: 20, fontWeight: "bold", color: "#000" },
  editIcon: { marginLeft: 6 },
  email: { fontSize: 14, color: "#555" },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 10,
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#000",
  },
  bookingRow: { flexDirection: "row", justifyContent: "space-around" },
  bookingItem: { alignItems: "center" },
  bookingText: { fontSize: 13, marginTop: 5, color: "#000" },

  menuCard: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#ddd",
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  menuText: { fontSize: 15, color: "#000" },
  logoutItem: { padding: 18, justifyContent: "center", alignItems: "flex-start" },
  logoutText: { fontSize: 15, fontWeight: "600", color: "#000" },
});
