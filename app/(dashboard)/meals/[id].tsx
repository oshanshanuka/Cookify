import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { createMeal, getMealById, updateMeal } from "@/services/mealService";
import { Meal } from "@/types/meal";
import { useLoader } from "@/context/LoaderContext";
import { useAuth } from "@/context/AuthContext";
import { MaterialIcons } from "@expo/vector-icons";

const MealFormScreen = () => {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isNew = !id || id === "new";
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const router = useRouter();
  const { hideLoader, showLoader } = useLoader();
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();
  const currentUserId = user?.uid;

  useEffect(() => {
    const load = async () => {
      if (!isNew && id) {
        try {
          showLoader();
          const meal = await getMealById(id);
          if (meal) {
            setTitle((meal as Meal).title || "");
            setDescription((meal as Meal).description || "");
            setImage((meal as Meal).image || "");
          }
        } finally {
          hideLoader();
        }
      }
    };
    load();
  }, [id]);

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
    if (!result.canceled && result.assets?.length > 0) {
      setImage(result.assets[0].uri);
    }
  };

  const uploadImageAsync = async (uri: string) => {
    if (!uri) return "";
    setUploading(true);
    try {
      const data = new FormData();
      data.append("file", {
        uri,
        type: "image/jpeg",
        name: "upload.jpg",
      } as any);
      data.append("upload_preset", "my_preset");

      const res = await fetch(
        "https://api.cloudinary.com/v1_1/dfwzzxgja/image/upload",
        {
          method: "POST",
          body: data,
        }
      );
      const result = await res.json();
      if (!result.secure_url) {
        console.error("Cloudinary upload failed:", result);
        return "";
      }
      return result.secure_url;
    } catch (err) {
      console.error("Image upload error:", err);
      return "";
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("Validation", "Title is required");
      return;
    }
    try {
      showLoader();
      let imageUrl = image ?? "";
      if (imageUrl && imageUrl.startsWith("file://")) {
        imageUrl = await uploadImageAsync(imageUrl);
      }
      const mealData = {
        title,
        description,
        image: imageUrl,
        name: title,
        userId: currentUserId ?? "",
        favorite: false,
        date: new Date().toISOString(),
      };
      if (isNew) {
        await createMeal(mealData);
      } else {
        await updateMeal(id, mealData);
      }
      router.back();
    } catch (err) {
      console.error("Error saving meal : ", err);
      Alert.alert("Error", "Fail to save meal");
    } finally {
      hideLoader();
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      {/* Header */}
      <View className="flex-row items-center mb-8">
        <MaterialIcons
          name={isNew ? "restaurant-menu" : "edit"}
          size={30}
          color="#2563eb"
          style={{ marginRight: 10 }}
        />
        <Text className="text-3xl font-extrabold text-gray-800">
          {isNew ? "Add New Meal" : "Update Meal"}
        </Text>
      </View>

      {/* Title input */}
      <Text className="text-gray-700 font-semibold mb-2">Meal Title</Text>
      <TextInput
        className="bg-gray-50 border border-gray-300 rounded-2xl px-4 py-3 text-base mb-5 shadow-sm"
        placeholder="Enter meal title"
        value={title}
        onChangeText={setTitle}
      />

      {/* Description input */}
      <Text className="text-gray-700 font-semibold mb-2">Meal Description</Text>
      <TextInput
        className="bg-gray-50 border border-gray-300 rounded-2xl px-4 py-3 text-base mb-5 shadow-sm"
        placeholder="Write a short description..."
        value={description}
        onChangeText={setDescription}
        multiline
      />

      {/* Image Picker */}
      <TouchableOpacity
        className="bg-yellow-500 rounded-2xl py-4 mb-5 shadow-md flex-row justify-center items-center"
        onPress={pickImage}
        disabled={uploading}
      >
        <MaterialIcons name="photo-camera" size={22} color="#fff" />
        <Text className="text-white font-semibold text-lg ml-2">
          {image ? "Change Meal Image" : "Upload Meal Image"}
        </Text>
      </TouchableOpacity>

      {image ? (
        <Image
          source={{ uri: image }}
          className="w-full h-52 rounded-2xl mb-6 shadow-md"
          resizeMode="cover"
        />
      ) : null}

      {/* Submit Button */}
      <TouchableOpacity
        className="bg-blue-600 rounded-2xl py-4 shadow-lg"
        onPress={handleSubmit}
        disabled={uploading}
      >
        <Text className="text-white font-bold text-lg text-center">
          {uploading ? "Uploading..." : isNew ? "Add Meal 🍽️" : "Update Meal ✅"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default MealFormScreen;
