import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, doc, getDocs, updateDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { auth, db } from "../../firebaseConfig";

interface Booking {
  id: string;
  service: string;
  repairmanName: string;
  status: "Pending" | "Accepted" | "Cancelled";
  date: string;
  feedback?: string;
}

export default function PendingBookingsPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const fetchBookings = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const snap = await getDocs(collection(db, "bookings"));
      const allBookings: Booking[] = [];
      snap.forEach((docu) => {
        const data = docu.data() as any;
        if (data.customerId === uid && data.status === "Pending") {
          allBookings.push({ id: docu.id, ...data });
        }
      });
      setBookings(allBookings);
    };

    fetchBookings();
  }, []);

  const handleCancel = async (id: string) => {
    const confirm = await new Promise<boolean>((resolve) => {
      Alert.alert("Cancel Booking", "Are you sure you want to cancel this booking?", [
        { text: "No", onPress: () => resolve(false) },
        { text: "Yes", onPress: () => resolve(true) },
      ]);
    });
    if (!confirm) return;

    const docRef = doc(db, "bookings", id);
    await updateDoc(docRef, { status: "Cancelled" });
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const handleReport = (booking: Booking) => {
    Alert.alert("Report", `Report booking with ${booking.repairmanName}`);
  };

  const handleChat = (booking: Booking) => {
    Alert.alert("Chat", `Chat with ${booking.repairmanName}`);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#fff", paddingTop: insets.top, paddingBottom: insets.bottom }}
      contentContainerStyle={{ padding: 15 }}
    >
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 15 }}>
        <Ionicons name="arrow-back" size={28} color="#000000ff" />
      </TouchableOpacity>

      <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 10 }}>Pending Bookings</Text>

      {bookings.length === 0 ? (
        <Text style={{ textAlign: "center", color: "#555", marginTop: 50 }}>
          No pending bookings
        </Text>
      ) : (
        bookings.map((b) => (
          <View key={b.id} style={styles.bookingCard}>
            <Text style={styles.service}>{b.service}</Text>
            <Text style={styles.repairman}>Repairman: {b.repairmanName}</Text>
            <Text style={styles.date}>Date: {b.date}</Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.button} onPress={() => handleReport(b)}>
                <Text style={styles.buttonText}>Report</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button} onPress={() => handleChat(b)}>
                <Text style={styles.buttonText}>Chat</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => handleCancel(b.id)}>
                <Text style={{ color: "#fff" }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bookingCard: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },
  service: { fontSize: 16, fontWeight: "bold", marginBottom: 5 },
  repairman: { fontSize: 14, marginBottom: 3 },
  date: { fontSize: 12, color: "#555", marginBottom: 10 },
  buttonRow: { flexDirection: "row", justifyContent: "space-between" },
  button: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#e0e0e0",
    flex: 1,
    marginRight: 5,
    alignItems: "center",
  },
  cancelButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#f44336",
    flex: 1,
    marginLeft: 5,
    alignItems: "center",
  },
  buttonText: { color: "#000" },
});
