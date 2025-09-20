import {
  View,
  Text,
  Pressable,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import React from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { login } from "@/services/authService";

const Login = () => {
  const router = useRouter();
  const [email, setEmail] = React.useState<string>("");
  const [password, setPassword] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [showPassword, setShowPassword] = React.useState<boolean>(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      router.replace("/home");
    } catch (err) {
      Alert.alert("Login Failed", "Please check your credentials and try again");
      console.error("Login Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white justify-center px-6">
      {/* App title / Logo */}
      <View className="items-center mb-10">
        <Ionicons name="restaurant" size={60} color="#3B82F6" />
        <Text className="text-3xl font-bold mt-3 text-gray-800">Cookify</Text>
        <Text className="text-gray-500 mt-1">Sign in to continue</Text>
      </View>

      {/* Email Input */}
      <View className="mb-4">
        <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3 bg-gray-50">
          <Ionicons name="mail-outline" size={20} color="gray" />
          <TextInput
            placeholder="Enter your email"
            placeholderTextColor="#9CA3AF"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            className="flex-1 ml-2 text-gray-800"
          />
        </View>
      </View>

      {/* Password Input */}
      <View className="mb-6">
        <View className="flex-row items-center border border-gray-300 rounded-xl px-4 py-3 bg-gray-50">
          <Ionicons name="lock-closed-outline" size={20} color="gray" />
          <TextInput
            placeholder="Enter your password"
            placeholderTextColor="#9CA3AF"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            className="flex-1 ml-2 text-gray-800"
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color="gray"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Login Button */}
      <TouchableOpacity
        className="bg-blue-500 rounded-xl py-4 items-center shadow-md"
        onPress={handleLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text className="text-white font-semibold text-lg">Login</Text>
        )}
      </TouchableOpacity>

      {/* Register link */}
      <View className="flex-row justify-center mt-6">
        <Text className="text-gray-600">Don’t have an account? </Text>
        <Pressable onPress={() => router.push("/register")}>
          <Text className="text-blue-500 font-semibold">Sign Up</Text>
        </Pressable>
      </View>

      {/* Footer */}
      <View className="mt-10 items-center">
        <Text className="text-xs text-gray-400 text-center">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </View>
  );
};

export default Login;
