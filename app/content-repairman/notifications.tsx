import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { auth, db } from "../../firebaseConfig";

interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: any;
  userId: string;
  type: "booking" | "system" | "other";
  status?: "pending" | "accepted" | "rejected";
}

export default function NotificationsPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const notifQuery = query(collection(db, "notifications"), where("userId", "==", uid));
      const notifSnap = await getDocs(notifQuery);
      const notifList: Notification[] = [];
      notifSnap.forEach((doc) => notifList.push({ id: doc.id, ...(doc.data() as any) }));

      notifList.sort((a, b) => b.timestamp?.seconds - a.timestamp?.seconds);
      setNotifications(notifList);
    };

    fetchNotifications();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", paddingTop: insets.top, paddingBottom: insets.bottom }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={28} color="#007bff" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Notifications</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 15 }}>
        {notifications.length === 0 ? (
          <Text style={{ textAlign: "center", color: "#555", marginTop: 50 }}>
            No notifications yet
          </Text>
        ) : (
          notifications.map((notif) => (
            <View key={notif.id} style={styles.notificationCard}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={styles.notifTitle}>{notif.title}</Text>
                <Text style={styles.notifTime}>
                  {notif.timestamp?.toDate ? notif.timestamp.toDate().toLocaleString() : ""}
                </Text>
              </View>
              <Text style={styles.notifMessage}>{notif.message}</Text>
              {notif.status && (
                <View
                  style={[
                    styles.statusBadge,
                    notif.status === "accepted"
                      ? { backgroundColor: "#4CAF50" }
                      : notif.status === "rejected"
                      ? { backgroundColor: "#F44336" }
                      : { backgroundColor: "#FFC107" },
                  ]}
                >
                  <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 12 }}>
                    {notif.status.toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#ddd",
    paddingHorizontal: 15,
    backgroundColor: "#fff",
  },
  backButton: { marginRight: 10 },
  headerText: { fontSize: 20, fontWeight: "bold", color: "#1976D2" },
  notificationCard: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  notifTitle: { fontWeight: "bold", fontSize: 16, color: "#0D47A1" },
  notifMessage: { fontSize: 14, color: "#333", marginTop: 5 },
  notifTime: { fontSize: 12, color: "#555" },
  statusBadge: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
});
