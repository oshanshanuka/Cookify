import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import {
  getUserProfile,
  updateUserProfile,
  createOrUpdateUserProfile,
  UserProfile,
} from "@/services/userService";
import * as ImagePicker from "expo-image-picker";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Form fields
  const [displayName, setDisplayName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (user?.uid && user?.email) {
      setIsLoading(true);
      try {
        let userProfile = await getUserProfile(user.uid);

        if (!userProfile && user.email) {
          await createOrUpdateUserProfile(user.uid, user.email, {
            displayName: user.email.split("@")[0],
          });
          userProfile = await getUserProfile(user.uid);
        }

        if (userProfile) {
          setProfile(userProfile);
          setDisplayName(userProfile.displayName || "");
          setProfileImage(userProfile.profileImage || "");
          setPhone(userProfile.phone || "");
          setBio(userProfile.bio || "");
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow access to your photos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!user?.uid || !user?.email) return;

    setIsSaving(true);
    try {
      await createOrUpdateUserProfile(user.uid, user.email, {
        displayName,
        profileImage,
        phone,
        bio,
      });
      await loadProfile();
      setIsEditing(false);
      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setDisplayName(profile?.displayName || "");
    setProfileImage(profile?.profileImage || "");
    setPhone(profile?.phone || "");
    setBio(profile?.bio || "");
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#10B981" />
        <Text className="mt-2 text-gray-600">Loading Cookify profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 p-5 bg-white">
      {/* Avatar */}
      <View className="items-center mb-6">
        <TouchableOpacity onPress={isEditing ? pickImage : undefined}>
          {profileImage ? (
            <Image
              source={{ uri: profileImage }}
              className="w-32 h-32 rounded-full mb-3"
            />
          ) : (
            <View className="w-32 h-32 rounded-full bg-gray-200 justify-center items-center mb-3">
              <Text className="text-gray-500">No Photo</Text>
            </View>
          )}
          {isEditing && (
            <Text className="text-blue-500 text-sm">Tap to change photo</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Cookify Name */}
      <View className="mb-4">
        <Text className="text-lg font-bold mb-2">🍳 Cookify Name</Text>
        {isEditing ? (
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Enter your Cookify name"
            className="border border-gray-300 p-3 rounded-lg text-base"
          />
        ) : (
          <Text className="p-3 bg-gray-100 rounded-lg text-base">
            {profile?.displayName || "Not set"}
          </Text>
        )}
      </View>

      {/* Email */}
      <View className="mb-4">
        <Text className="text-lg font-bold mb-2">📧 Email</Text>
        <Text className="p-3 bg-gray-100 rounded-lg text-base text-gray-600">
          {user?.email}
        </Text>
      </View>

      {/* Phone */}
      <View className="mb-4">
        <Text className="text-lg font-bold mb-2">📱 Phone Number</Text>
        {isEditing ? (
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter phone number"
            className="border border-gray-300 p-3 rounded-lg text-base"
          />
        ) : (
          <Text className="p-3 bg-gray-100 rounded-lg text-base">
            {profile?.phone || "Not set"}
          </Text>
        )}
      </View>

      {/* Bio */}
      <View className="mb-6">
        <Text className="text-lg font-bold mb-2">📝 About Me</Text>
        {isEditing ? (
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Write something about yourself"
            multiline
            className="border border-gray-300 p-3 rounded-lg text-base h-24 text-top"
          />
        ) : (
          <Text className="p-3 bg-gray-100 rounded-lg text-base min-h-[96px]">
            {profile?.bio || "No bio added yet"}
          </Text>
        )}
      </View>

      {/* Buttons */}
      {isEditing ? (
        <View className="flex-row justify-between mb-5">
          <TouchableOpacity
            onPress={handleCancel}
            disabled={isSaving}
            className="flex-1 bg-gray-300 p-4 rounded-lg mr-2"
          >
            <Text className="text-center text-base">Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSave}
            disabled={isSaving}
            className="flex-1 bg-green-500 p-4 rounded-lg ml-2"
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text className="text-center text-base text-white">Save</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          onPress={() => setIsEditing(true)}
          className="bg-blue-500 p-4 rounded-lg mb-5"
        >
          <Text className="text-center text-base text-white">
             Edit Profile
          </Text>
        </TouchableOpacity>
      )}

      {/* Logout */}
      <TouchableOpacity
        onPress={signOut}
        className="bg-red-500 p-4 rounded-lg"
      >
        <Text className="text-center text-base text-white">Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
