import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { getAuth } from "firebase/auth";
import React, { useEffect, useState } from "react";
import {
  BackHandler,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// 🔹 Firestore
import { doc, onSnapshot, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../../firebaseConfig"; // <-- your Firestore instance

type Message = {
  id: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  timestamp?: Date;
};

export default function ChatScreen() {
  const { chatId, name } = useLocalSearchParams<{ chatId: string; name: string }>();
  const router = useRouter();
  const [input, setInput] = useState("");
  const auth = getAuth();
  const userId = auth.currentUser?.uid;

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      senderId: "user123",
      text: "Hey! How are you?",
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
    },
    {
      id: "2",
      senderId: "anon",
      text: "I'm good, just working on the project 🚀",
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
    },
  ]);

  const insets = useSafeAreaInsets();

  const formatTime = (date?: Date) =>
    date?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) || "";

  const sendMessage = () => {
    if (!input.trim()) return;
    const newMsg: Message = {
      id: Date.now().toString(),
      senderId: userId || "user123",
      text: input,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMsg]);
    setInput("");
  };

  const sendImage = async (fromCamera: boolean = false) => {
    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 1,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 1,
        });

    if (!result.canceled) {
      const asset = result.assets[0];
      const newMsg: Message = {
        id: Date.now().toString(),
        senderId: userId || "user123",
        imageUrl: asset.uri,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, newMsg]);
    }
  };

  // 🔹 Mark yourself online/offline
  useEffect(() => {
    if (!userId) return;
    updateDoc(doc(db, "users", userId), {
      isOnline: true,
      lastActive: serverTimestamp(),
    });
    return () => {
      updateDoc(doc(db, "users", userId), {
        isOnline: false,
        lastActive: serverTimestamp(),
      });
    };
  }, [userId]);

  // 🔹 Listen to participant's status
  const [isActive, setIsActive] = useState(false);
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "users", chatId), (snap) => {
      setIsActive(snap.data()?.isOnline);
    });
    return () => unsub();
  }, [chatId]);

  // 🔹 Handle Android hardware back
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        router.back();
        return true;
      };
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );
      return () => subscription.remove();
    }, [router])
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#fff", paddingTop: insets.top }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerText}>{name}</Text>
          {isActive && <Text style={{ fontSize: 12, color: "green" }}>Active now</Text>}
        </View>
      </View>

      {/* Messages */}
      <FlatList
        style={{ flex: 1, paddingHorizontal: 10 }}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={[
              styles.msgContainer,
              item.senderId === (userId || "user123")
                ? styles.msgRight
                : styles.msgLeft,
            ]}
          >
            <View
              style={[
                styles.msgBubble,
                item.senderId === (userId || "user123")
                  ? styles.customerBubble
                  : styles.repairmanBubble,
              ]}
            >
              {item.text && <Text style={styles.msgText}>{item.text}</Text>}
              {item.imageUrl && (
                <Image source={{ uri: item.imageUrl }} style={styles.msgImage} />
              )}
            </View>
            <Text style={styles.timeText}>{formatTime(item.timestamp)}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: insets.bottom + 70 }}
      />

      {/* Input bar */}
      <View style={[styles.inputBar, { paddingBottom: insets.bottom }]}>
        <TouchableOpacity
          onPress={() => sendImage(false)}
          onLongPress={() => sendImage(true)}
          style={styles.pin}
        >
          <Ionicons name="attach" size={22} color="#555" />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={input}
          onChangeText={setInput}
        />
        <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
          <Text style={{ color: "#fff", fontWeight: "bold" }}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#f9f9f9",
  },
  backBtn: { marginRight: 10, padding: 4 },
  headerText: { fontSize: 18, fontWeight: "bold", color: "#333" },
  msgContainer: { marginVertical: 5, maxWidth: "80%" },
  msgRight: { alignSelf: "flex-end", alignItems: "flex-end" },
  msgLeft: { alignSelf: "flex-start", alignItems: "flex-start" },
  msgBubble: {
    padding: 10,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  customerBubble: { backgroundColor: "#dcf8c6", borderTopRightRadius: 0 },
  repairmanBubble: { backgroundColor: "#f1f0f0", borderTopLeftRadius: 0 },
  msgText: { fontSize: 15, color: "#222" },
  msgImage: { width: 180, height: 180, borderRadius: 12, marginTop: 5 },
  timeText: { fontSize: 11, color: "#999", marginTop: 2 },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fafafa",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    paddingHorizontal: 12,
    marginHorizontal: 8,
    backgroundColor: "#fff",
  },
  sendBtn: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  pin: { paddingHorizontal: 6 },
});
