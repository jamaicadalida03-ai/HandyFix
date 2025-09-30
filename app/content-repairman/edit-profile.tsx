import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { getAuth } from "firebase/auth";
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
    name: "John Doe",
    phone: "+63 912 345 6789",
    email: "johndoe@email.com",
    address: "123 Sample Street, Manila",
    photoURL: "https://randomuser.me/api/portraits/men/32.jpg",
  });

  useEffect(() => {
    (async () => {
      if (!user) return;
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) setProfile((prev) => ({ ...prev, ...snap.data() }));
    })();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), profile);
      Alert.alert("Success", "Profile updated successfully!");
      setIsEditing(false);
    } catch {
      Alert.alert("Error", "Could not update profile");
    }
  };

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

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      {/* COVER */}
      <View style={styles.cover}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={pickImage}
          style={styles.avatarWrapper}
          activeOpacity={isEditing ? 0.7 : 1}
        >
          <Image source={{ uri: profile.photoURL }} style={styles.avatar} />
          {isEditing && (
            <View style={styles.cameraIcon}>
              <Ionicons name="camera" size={20} color="#fff" />
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* FORM */}
      <View style={styles.form}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          {!isEditing && (
            <TouchableOpacity onPress={() => setIsEditing(true)}>
              <Ionicons name="create-outline" size={24} color="#00796B" />
            </TouchableOpacity>
          )}
        </View>

        {/** Full Name */}
        <Text style={styles.label}>Full Name</Text>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={profile.name}
            onChangeText={(text) => setProfile({ ...profile, name: text })}
          />
        ) : (
          <Text style={styles.infoText}>{profile.name}</Text>
        )}

        {/** Email */}
        <Text style={styles.label}>Email</Text>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={profile.email}
            onChangeText={(text) => setProfile({ ...profile, email: text })}
            keyboardType="email-address"
          />
        ) : (
          <Text style={styles.infoText}>{profile.email}</Text>
        )}

        {/** Phone */}
        <Text style={styles.label}>Phone</Text>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={profile.phone}
            onChangeText={(text) => setProfile({ ...profile, phone: text })}
            keyboardType="phone-pad"
          />
        ) : (
          <Text style={styles.infoText}>{profile.phone}</Text>
        )}

        {/** Address */}
        <Text style={styles.label}>Address</Text>
        {isEditing ? (
          <TextInput
            style={styles.input}
            value={profile.address}
            onChangeText={(text) => setProfile({ ...profile, address: text })}
          />
        ) : (
          <Text style={styles.infoText}>{profile.address}</Text>
        )}

        {/** Save + Cancel */}
        {isEditing && (
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => setIsEditing(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  cover: {
    backgroundColor: "#00796B",
    height: 200,
    justifyContent: "flex-end",
    alignItems: "center",
    position: "relative",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    paddingBottom: 20,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "rgba(0,0,0,0.3)",
    padding: 8,
    borderRadius: 20,
  },
  avatarWrapper: { alignItems: "center" },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: "#fff" },
  cameraIcon: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "#00796B",
    borderRadius: 20,
    padding: 5,
  },
  form: { marginTop: 30, padding: 20 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#333" },
  label: { fontSize: 14, fontWeight: "bold", color: "#00796B", marginTop: 15 },
  infoText: { fontSize: 16, color: "#444", marginTop: 6, padding: 12, backgroundColor: "#f5f5f5", borderRadius: 10 },
  input: { borderWidth: 1, borderColor: "#B2DFDB", borderRadius: 10, padding: 12, fontSize: 16, marginTop: 6, backgroundColor: "#fff" },
  buttonRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 30 },
  saveButton: { backgroundColor: "#388E3C", paddingVertical: 14, borderRadius: 12, flex: 0.48, alignItems: "center" },
  saveText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  cancelButton: { backgroundColor: "#E0E0E0", paddingVertical: 14, borderRadius: 12, flex: 0.48, alignItems: "center" },
  cancelText: { color: "#333", fontWeight: "bold", fontSize: 16 },
});
