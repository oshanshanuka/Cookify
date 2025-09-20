import { register } from "@/services/authService";
import { createUserProfile } from "@/services/userService";
import { useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

const Register = () => {
  const router = useRouter();
  const [email, setEmail] = React.useState<string>("");
  const [password, setPassword] = React.useState<string>("");
  const [confirmPassword, setConfirmPassword] = React.useState<string>("");
  const [displayName, setDisplayName] = React.useState<string>("");
  const [profileImage, setProfileImage] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  // Image picker handler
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

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword || !displayName) {
      alert("Please fill in all required fields");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await register(email, password);
      const user = userCredential.user;

      // Create user profile
      await createUserProfile({
        uid: user.uid,
        email: user.email || email,
        displayName,
        profileImage: profileImage || "",
        createdAt: new Date().toISOString(),
      });

      router.replace("/home");
    } catch (err) {
      alert("Registration Failed");
      console.error("Registration Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white justify-center px-6">
      {/* App Logo / Title */}
      <View className="items-center mb-8">
        <Ionicons name="restaurant" size={60} color="#3B82F6" />
        <Text className="text-3xl font-bold mt-3 text-gray-800">Cookify</Text>
        <Text className="text-gray-500 mt-1">Create your account</Text>
      </View>

      {/* Profile Image Picker */}
      <TouchableOpacity
        onPress={pickImage}
        className="self-center mb-6"
      >
        {profileImage ? (
          <Image
            source={{ uri: profileImage }}
            style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              borderWidth: 2,
              borderColor: "#3B82F6",
            }}
          />
        ) : (
          <View className="w-24 h-24 rounded-full bg-gray-200 items-center justify-center border-2 border-dashed border-gray-400">
            <Ionicons name="camera" size={28} color="gray" />
          </View>
        )}
      </TouchableOpacity>

      {/* Display Name */}
      <View className="mb-4">
        <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3 bg-gray-50">
          <Ionicons name="person-outline" size={20} color="gray" />
          <TextInput
            placeholder="Display Name"
            placeholderTextColor="#9CA3AF"
            value={displayName}
            onChangeText={setDisplayName}
            className="flex-1 ml-2 text-gray-800"
          />
        </View>
      </View>

      {/* Email */}
      <View className="mb-4">
        <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3 bg-gray-50">
          <Ionicons name="mail-outline" size={20} color="gray" />
          <TextInput
            placeholder="Email"
            placeholderTextColor="#9CA3AF"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            className="flex-1 ml-2 text-gray-800"
          />
        </View>
      </View>

      {/* Password */}
      <View className="mb-4">
        <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3 bg-gray-50">
          <Ionicons name="lock-closed-outline" size={20} color="gray" />
          <TextInput
            placeholder="Password"
            placeholderTextColor="#9CA3AF"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            className="flex-1 ml-2 text-gray-800"
          />
        </View>
      </View>

      {/* Confirm Password */}
      <View className="mb-6">
        <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3 bg-gray-50">
          <Ionicons name="lock-closed-outline" size={20} color="gray" />
          <TextInput
            placeholder="Confirm Password"
            placeholderTextColor="#9CA3AF"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            className="flex-1 ml-2 text-gray-800"
          />
        </View>
      </View>

      {/* Register Button */}
      <TouchableOpacity
        className="bg-blue-500 rounded-xl py-4 items-center shadow-md"
        onPress={handleRegister}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text className="text-white font-semibold text-lg">Register</Text>
        )}
      </TouchableOpacity>

      {/* Go to Login */}
      <View className="flex-row justify-center mt-6">
        <Text className="text-gray-600">Already have an account? </Text>
        <Pressable onPress={() => router.push("/login")}>
          <Text className="text-blue-500 font-semibold">Login</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default Register;
