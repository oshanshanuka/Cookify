import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import MealCard from "@/components/MealCard";
import React, { useEffect, useState } from "react";
import { getMeals, deleteMeal, mealColRef } from "@/services/mealService";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Meal } from "@/types/meal";
import { useLoader } from "@/context/LoaderContext";
import { onSnapshot } from "firebase/firestore";

const MealsScreen = () => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const { hideLoader, showLoader } = useLoader();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onSnapshot(
      mealColRef,
      (snapshot) => {
        const mealList = snapshot.docs.map((mealRef) => ({
          id: mealRef.id,
          ...mealRef.data(),
        })) as Meal[];
        setMeals(mealList);
      },
      (err) => {
        console.error(err);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleDelete = (id: string) => {
    Alert.alert("Confirm Delete", "Are you sure you want to delete this meal?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          showLoader();
          try {
            await deleteMeal(id);
            setMeals((prevMeals) => prevMeals.filter((meal) => meal.id !== id));
          } catch (error) {
            console.error(error);
          } finally {
            hideLoader();
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white py-6 px-5 shadow-sm border-b border-gray-200 rounded-b-3xl">
        <Text className="text-black text-3xl font-extrabold tracking-tight py-5">
          🍽️ My Meals
        </Text>
        <Text className="text-gray-500 mt-1 text-base">
          Track, edit & add your delicious meals
        </Text>
      </View>

      {/* Meal List */}
      <ScrollView
        className="flex-1 px-4 mt-4"
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {meals.length > 0 ? (
          meals.map((meal) => (
            <View
              key={meal.id}
              className="bg-white rounded-2xl shadow-md mb-5 p-4 relative border border-gray-100"
            >
              <MealCard
                meal={meal}
                onFavorite={() => {}}
                onDelete={() => handleDelete(meal.id ?? "")}
              />
              <Pressable
                onPress={() => router.push(`/(dashboard)/meals/${meal.id}`)}
                className="absolute top-3 right-4 bg-blue-50 px-3 py-1 rounded-full"
              >
                <Text className="text-blue-600 font-semibold text-sm">Edit</Text>
              </Pressable>
            </View>
          ))
        ) : (
          <View className="items-center mt-20">
            <MaterialIcons name="fastfood" size={50} color="#cbd5e1" />
            <Text className="text-gray-500 mt-3 text-lg font-medium">
              No meals added yet
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Floating Add Button */}
      <Pressable
        className="absolute bottom-8 right-6 bg-blue-600 w-16 h-16 rounded-full shadow-2xl items-center justify-center active:scale-95"
        onPress={() => router.push("/(dashboard)/meals/new")}
      >
        <MaterialIcons name="add" size={32} color="#fff" />
      </Pressable>
    </View>
  );
};

export default MealsScreen;
