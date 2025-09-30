import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { getAuth, updatePassword } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { db } from "../../firebaseConfig";

export default function EditProfile() {
  const router = useRouter();
  const auth = getAuth();
  const user = auth.currentUser;
  const insets = useSafeAreaInsets();

  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    photoURL: "",
  });
  const [password, setPassword] = useState("");

  useEffect(() => {
    (async () => {
      if (!user) return;
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) setProfile((prev) => ({ ...prev, ...snap.data() }));
    })();
  }, [user]);

  const pickImage = async () => {
    if (!isEditing) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) await uploadImage(result.assets[0].uri);
  };

  const uploadImage = async (uri: string) => {
    if (!user) return;
    const storage = getStorage();
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, `profilePictures/${user.uid}.jpg`);
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    setProfile((prev) => ({ ...prev, photoURL: downloadURL }));
  };

  const handleSave = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), profile);
      if (password.trim() !== "") await updatePassword(user, password);
      Alert.alert("Success", "Profile updated successfully!");
      setPassword("");
      setIsEditing(false);
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) Alert.alert("Error", err.message);
      else Alert.alert("Error", "Could not update profile");
    }
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <View style={styles.cover}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={26} color="#000" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={pickImage}
          style={styles.avatarWrapper}
          activeOpacity={isEditing ? 0.7 : 1}
        >
          {profile.photoURL ? (
            <Image source={{ uri: profile.photoURL }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={64} color="#000" />
            </View>
          )}
          {isEditing && (
            <View style={styles.cameraIcon}>
              <Ionicons name="camera" size={20} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
            <Ionicons
              name={isEditing ? "checkmark-done-outline" : "create-outline"}
              size={26}
              color="#000"
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Full Name</Text>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={profile.name}
            onChangeText={(text) => setProfile({ ...profile, name: text })}
            placeholder="Enter your name"
            placeholderTextColor="#888"
          />
        ) : (
          <Text style={styles.infoText}>{profile.name || "No Name"}</Text>
        )}

        <Text style={styles.label}>Email</Text>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={profile.email}
            onChangeText={(text) => setProfile({ ...profile, email: text })}
            keyboardType="email-address"
            placeholder="Enter your email"
            placeholderTextColor="#888"
          />
        ) : (
          <Text style={styles.infoText}>{profile.email || "No Email"}</Text>
        )}

        <Text style={styles.label}>Phone</Text>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={profile.phone}
            onChangeText={(text) => setProfile({ ...profile, phone: text })}
            keyboardType="phone-pad"
            placeholder="Enter your phone"
            placeholderTextColor="#888"
          />
        ) : (
          <Text style={styles.infoText}>{profile.phone || "No Phone"}</Text>
        )}

        <Text style={styles.label}>Address</Text>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={profile.address}
            onChangeText={(text) => setProfile({ ...profile, address: text })}
            placeholder="Enter your address"
            placeholderTextColor="#888"
          />
        ) : (
          <Text style={styles.infoText}>{profile.address || "No Address"}</Text>
        )}

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={[styles.input, isEditing && { backgroundColor: "#fff" }]}
          value={password}
          onChangeText={setPassword}
          placeholder="Enter new password"
          placeholderTextColor="#888"
          secureTextEntry
          editable={isEditing}
        />

        {isEditing && (
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveText}>Save Changes</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  cover: {
    backgroundColor: "#fff",
    height: 220,
    justifyContent: "flex-end",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingBottom: 20,
    borderWidth: 1,
    borderColor: "#000",
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
    padding: 8,
    borderRadius: 20,
  },
  avatarWrapper: { alignItems: "center" },
  avatar: { width: 130, height: 130, borderRadius: 65, borderWidth: 2, borderColor: "#000" },
  avatarPlaceholder: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#000",
  },
  cameraIcon: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "#000",
    borderRadius: 20,
    padding: 5,
  },
  form: { padding: 20, marginTop: 20 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  sectionTitle: { fontSize: 22, fontWeight: "bold", color: "#000" },
  label: { fontSize: 16, fontWeight: "600", color: "#000", marginTop: 15 },
  infoText: { fontSize: 16, color: "#000", marginTop: 6, padding: 12, backgroundColor: "#fff", borderWidth: 1, borderColor: "#000", borderRadius: 10 },
  input: { borderWidth: 1, borderColor: "#000", borderRadius: 10, padding: 14, fontSize: 16, marginTop: 6, backgroundColor: "#fff", color: "#000" },
  saveButton: {
    backgroundColor: "#000",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 30,
  },
  saveText: { color: "#fff", fontWeight: "bold", fontSize: 18 },
});
