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
import { MaterialIcons } from "@expo/vector-icons"; // ✅ Import icons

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
      className="flex-1 bg-gray-50"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      {/* Header with icon */}
      <View className="flex-row items-center mb-6">
        <MaterialIcons
          name={isNew ? "add-circle-outline" : "edit"}
          size={28}
          color="#2563eb"
          style={{ marginRight: 8 }}
        />
        <Text className="text-3xl font-bold text-blue-600">
          {isNew ? "Add Meal" : "Edit Meal"}
        </Text>
      </View>

      {/* Title input */}
      <TextInput
        className="bg-white border border-gray-300 rounded-xl px-4 py-3 text-base mb-4 shadow-sm"
        placeholder="Meal title"
        value={title}
        onChangeText={setTitle}
      />

      {/* Description input */}
      <TextInput
        className="bg-white border border-gray-300 rounded-xl px-4 py-3 text-base mb-4 shadow-sm"
        placeholder="Meal description"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      {/* Image Picker */}
      <TouchableOpacity
        className="bg-yellow-400 rounded-xl py-3 mb-4 shadow-md"
        onPress={pickImage}
        disabled={uploading}
      >
        <Text className="text-white font-semibold text-lg text-center">
          {image ? "Change Meal Image" : "Select Meal Image"}
        </Text>
      </TouchableOpacity>

      {image ? (
        <Image
          source={{ uri: image }}
          className="w-full h-48 rounded-xl mb-4"
          resizeMode="cover"
        />
      ) : null}

      {/* Submit Button */}
      <TouchableOpacity
        className="bg-blue-600 rounded-xl py-4 shadow-lg"
        onPress={handleSubmit}
        disabled={uploading}
      >
        <Text className="text-white font-bold text-lg text-center">
          {uploading ? "Uploading..." : isNew ? "Add Meal" : "Update Meal"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default MealFormScreen;
