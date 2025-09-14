import React, { useContext, useEffect, useState } from "react";
import { View, Text, FlatList } from "react-native";
import { AuthContext } from "../../context/AuthContext";
import { getMeals } from "../../services/mealService";
import MealCard from "../../components/MealCard";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";

export default function HomeScreen() {
  const { user } = useContext(AuthContext);
  const [meals, setMeals] = useState<{ id: string }[]>([]);
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    if (user) {
      // fetch meals
      getMeals(user.uid).then(setMeals);

      // fetch username from Firestore (users collection)
      const fetchUserName = async () => {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            setUsername(userDoc.data().name || "User");
          } else {
            setUsername("User");
          }
        } catch (error) {
          console.error("Error fetching username:", error);
          setUsername("User");
        }
      };

      fetchUserName();
    }
  }, [user]);

  return (
    <View className="flex-1 bg-white px-4 pt-12">
      {/* Header */}
      <View className="items-center mb-10">
        {/* Cookify Title + Slogan */}
        <Text className="text-2xl font-bold text-blue-600">🍲 Cookify</Text>
        <Text className="text-gray-500 text-sm">Your daily meal companion</Text>
      </View>

      {/* Hello username - below title, right side */}
      <View className="items-end mb-6">
        <Text className="text-gray-700 font-semibold text-base">
          Hello, {username} 👋
        </Text>
      </View>

      {/* Meals List */}
      <FlatList
        data={meals}
        renderItem={({ item }) => <MealCard meal={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}
