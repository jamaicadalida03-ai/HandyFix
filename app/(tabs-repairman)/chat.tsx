import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// 🔹 import Firestore
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../firebaseConfig"; // <-- your Firestore instance

type Chat = {
  id: string;          // ideally the participantId or chatId
  lastMsg: string;
  lastTime: string;
  participants: string;
};

export default function Chat() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const [chats] = useState<Chat[]>([
    {
      id: "1",
      lastMsg: "Hey, are we still meeting later?",
      lastTime: "10:30 AM",
      participants: "John Doe",
    },
    {
      id: "2",
      lastMsg: "I just uploaded the report 🚀",
      lastTime: "09:15 AM",
      participants: "Jane Smith",
    },
  ]);

  // 🔹 listen for online status for each participant
  const [userStatus, setUserStatus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const unsubscribes = chats.map((c) =>
      onSnapshot(doc(db, "users", c.id), (snap) => {
        setUserStatus((prev) => ({
          ...prev,
          [c.id]: snap.data()?.isOnline,
        }));
      })
    );
    return () => unsubscribes.forEach((u) => u());
  }, [chats]);

  const filteredChats = chats.filter(
    (c) =>
      c.participants.toLowerCase().includes(search.toLowerCase()) ||
      c.lastMsg.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Chats</Text>

      {/* Search bar */}
      <View style={styles.searchWrapper}>
        <Ionicons name="search" size={18} color="#888" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#999"
        />
      </View>

      <FlatList
        data={filteredChats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatItem}
            onPress={() =>
              router.push({
                pathname: "//chat-screen-customer",
                params: { chatId: item.id, name: item.participants },
              })
            }
          >
            <View style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.participants}</Text>
              <Text style={styles.msg} numberOfLines={1}>
                {item.lastMsg}
              </Text>
              {userStatus[item.id] && (
                <Text style={{ fontSize: 11, color: "green" }}>Active</Text>
              )}
            </View>
            <Text style={styles.time}>{item.lastTime}</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 0 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 5 },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 8,
    color: "#222",
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    borderRadius: 20,
    paddingHorizontal: 10,
    marginHorizontal: 10,
    marginBottom: 12,
  },
  searchIcon: { marginRight: 6 },
  searchInput: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 15,
    color: "#333",
  },
  chatItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderColor: "#f0f0f0",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#ddd",
    marginRight: 12,
  },
  name: { fontWeight: "600", fontSize: 16, color: "#111", marginBottom: 2 },
  msg: { color: "#555", fontSize: 14 },
  time: { fontSize: 12, color: "#999", marginLeft: 8 },
});
