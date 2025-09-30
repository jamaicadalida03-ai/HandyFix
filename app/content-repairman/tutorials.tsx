import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { collection, getDocs, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { db } from "../../firebaseConfig";

interface Feedback {
  rating: number;
  comment: string;
  service?: string;
  date?: string;
}

export default function RatingsPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ customerId?: string }>();
  const customerId = params.customerId;

  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      if (!customerId) return;

      const snap = await getDocs(
        query(
          collection(db, "bookings"),
          where("customerId", "==", customerId),
          where("feedback", "!=", null)
        )
      );

      const allFeedbacks: Feedback[] = [];
      snap.forEach((docu) => {
        const data = docu.data() as any;
        if (data.feedback) {
          allFeedbacks.push({
            rating: data.feedback.rating,
            comment: data.feedback.comment,
            service: data.service,
            date: data.date,
          });
        }
      });

      setFeedbacks(allFeedbacks);
    };

    fetchFeedbacks();
  }, [customerId]);

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={20}
          color="#FFD700"
        />
      );
    }
    return <View style={{ flexDirection: "row", marginTop: 4 }}>{stars}</View>;
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#fff", paddingTop: insets.top, paddingBottom: insets.bottom }}
      contentContainerStyle={{ padding: 15 }}
    >
      {/* Header */}
      <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 15 }}>
        <Ionicons name="arrow-back" size={28} color="#007bff" />
      </TouchableOpacity>

      <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 10 }}>
        Your Feedbacks
      </Text>

      {feedbacks.length === 0 ? (
        <Text style={{ textAlign: "center", color: "#555", marginTop: 50 }}>
          You haven't submitted any feedback yet
        </Text>
      ) : (
        feedbacks.map((f, idx) => (
          <View key={idx} style={styles.feedbackCard}>
            <Text style={{ fontWeight: "bold", fontSize: 16 }}>{f.service || "Service"}</Text>
            {renderStars(f.rating)}
            <Text style={{ marginTop: 5, fontSize: 14 }}>{f.comment}</Text>
            {f.date && (
              <Text style={{ marginTop: 5, fontSize: 12, color: "#777" }}>{f.date}</Text>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  feedbackCard: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },
});
