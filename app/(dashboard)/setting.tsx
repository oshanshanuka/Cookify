import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { signOut, deleteUser } from "firebase/auth";
import { auth } from "../../firebase"; // 👈 adjust path to your firebase.ts

const SettingScreen = () => {
  const router = useRouter();

  // ✅ Logout with confirmation
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Yes",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut(auth);
            router.replace("/login"); // 👈 go back to login
          } catch (error) {
            console.error("Logout error:", error);
          }
        },
      },
    ]);
  };

  // ✅ Delete account with confirmation
  const handleDelete = () => {
    Alert.alert(
      "Delete Account",
      "This will permanently remove your account. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes",
          style: "destructive",
          onPress: async () => {
            try {
              if (auth.currentUser) {
                await deleteUser(auth.currentUser);
                router.replace("/login"); // 👈 go back to login
              }
            } catch (error) {
              console.error("Delete error:", error);
              Alert.alert("Error", "Could not delete account.");
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView className="flex-1 bg-white px-6 py-8">
      {/* Header */}
      <Text className="text-3xl font-bold text-center mb-6">⚙️ Settings</Text>

      {/* Account */}
      <Text className="text-lg font-semibold text-gray-700 mb-3">Account</Text>
      <View className="bg-gray-100 rounded-2xl mb-6">
        <TouchableOpacity
          className="flex-row items-center p-4 border-b border-gray-200"
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={22} color="red" />
          <Text className="ml-3 text-base text-red-600">Logout</Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center p-4" onPress={handleDelete}>
          <Ionicons name="trash-outline" size={22} color="red" />
          <Text className="ml-3 text-base text-red-600">Delete Account</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default SettingScreen;
