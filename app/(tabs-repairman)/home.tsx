import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";

export default function RepairmanHomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [earnings, setEarnings] = useState({ thisMonth: 0, pending: 0, total: 0 });
  const [jobs, setJobs] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const snap = await getDoc(doc(db, "repairmen", currentUser.uid));
        if (snap.exists()) {
          setProfile(snap.data());
        }
        await fetchEarnings(currentUser.uid);
        await fetchJobs(currentUser.uid);
      } else {
        router.replace("/");
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchEarnings = async (uid: string) => {
    try {
      const q = query(collection(db, "jobs"), where("repairmanId", "==", uid));
      const querySnap = await getDocs(q);
      let thisMonth = 0;
      let pending = 0;
      let total = 0;
      const now = new Date();
      querySnap.forEach((docSnap) => {
        const data = docSnap.data();
        total += data.amount || 0;
        if (data.status === "completed" && new Date(data.date).getMonth() === now.getMonth()) {
          thisMonth += data.amount || 0;
        }
        if (data.status === "pending_release") {
          pending += data.amount || 0;
        }
      });
      setEarnings({ thisMonth, pending, total });
    } catch (e) {
      console.error("Error fetching earnings", e);
    }
  };

  const fetchJobs = async (uid: string) => {
    try {
      const q = query(
        collection(db, "jobs"),
        where("repairmanId", "==", uid),
        where("status", "in", ["pending", "accepted"])
      );
      const querySnap = await getDocs(q);
      const list: any[] = [];
      querySnap.forEach((docSnap) => list.push({ id: docSnap.id, ...docSnap.data() }));
      setJobs(list);
    } catch (e) {
      console.error("Error fetching jobs", e);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace("/");
    } catch (error) {
      Alert.alert("Logout failed");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 20 }}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Image
            source={{ uri: profile?.photoURL || "https://source.unsplash.com/100x100/?person" }}
            style={styles.avatar}
          />
          <TouchableOpacity onPress={handleLogout}>
            <MaterialIcons name="logout" size={24} color="#000" />
          </TouchableOpacity>
        </View>
        <Text style={styles.welcome}>Welcome, {profile?.name || "Repairman"}!</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Earning Summary</Text>
        <Text style={styles.earningText}>This month: ₱{earnings.thisMonth}</Text>
        <Text style={styles.earningText}>Pending Release: ₱{earnings.pending}</Text>
        <Text style={styles.earningText}>Total Earnings: ₱{earnings.total}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Statistics</Text>
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <TouchableOpacity onPress={() => router.push("/content-repairman/rate")}>
              <FontAwesome5 name="star" size={22} color="#000" />
            </TouchableOpacity>
            <Text style={styles.statText}>Rate</Text>
          </View>
          <View style={styles.statItem}>
            <TouchableOpacity onPress={() => router.push("/content-repairman/pending")}>
              <Ionicons name="time-outline" size={24} color="#000" />
            </TouchableOpacity>
            <Text style={styles.statText}>Pending</Text>
          </View>
          <View style={styles.statItem}>
            <TouchableOpacity onPress={() => router.push("/content-repairman/completed")}>
              <Ionicons name="checkmark-done-circle-outline" size={24} color="#000" />
            </TouchableOpacity>
            <Text style={styles.statText}>Completed</Text>
          </View>
          <View style={styles.statItem}>
            <TouchableOpacity onPress={() => router.push("/content-repairman/cancelled")}>
              <Ionicons name="close-circle-outline" size={24} color="#000" />
            </TouchableOpacity>
            <Text style={styles.statText}>Cancelled</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Upcoming Jobs</Text>
        {jobs.length === 0 ? (
          <Text style={styles.placeholder}>No upcoming jobs.</Text>
        ) : (
          jobs.map((job) => (
            <View key={job.id} style={styles.jobItem}>
              <Text style={styles.jobTitle}>{job.title || "Service Job"}</Text>
              <Text style={styles.jobDetail}>{job.date}</Text>
              <Text style={styles.jobDetail}>₱{job.amount}</Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recommended</Text>
        <TouchableOpacity style={styles.recommendItem} onPress={() => router.push("/content-repairman/tutorials")}>
          <Ionicons name="book-outline" size={20} color="#000" />
          <Text style={styles.recommendText}>Skill Tutorials</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.recommendItem} onPress={() => router.push("/content-repairman/support")}>
          <Ionicons name="help-circle-outline" size={20} color="#000" />
          <Text style={styles.recommendText}>Support</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.recommendItem} onPress={() => router.push("/content-repairman/about")}>
          <Ionicons name="information-circle-outline" size={20} color="#000" />
          <Text style={styles.recommendText}>About HandyFix</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { padding: 20, backgroundColor: "#fff" },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  welcome: { fontSize: 18, fontWeight: "bold", color: "#000", marginTop: 10 },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginVertical: 10,
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  cardTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 10, color: "#000" },
  earningText: { fontSize: 14, color: "#333", marginVertical: 2 },

  statRow: { flexDirection: "row", justifyContent: "space-around", marginTop: 10 },
  statItem: { alignItems: "center" },
  statText: { fontSize: 13, marginTop: 5, color: "#000" },

  placeholder: { fontSize: 14, color: "#777" },

  jobItem: { marginBottom: 10, borderBottomWidth: 1, borderBottomColor: "#eee", paddingBottom: 6 },
  jobTitle: { fontSize: 14, fontWeight: "600", color: "#000" },
  jobDetail: { fontSize: 13, color: "#444" },

  recommendItem: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  recommendText: { fontSize: 14, marginLeft: 8, color: "#000" },
});
