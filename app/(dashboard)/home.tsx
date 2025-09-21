import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "expo-router";
import MealCard from "../../components/MealCard";
import {
  getMeals,
  getPlannedMeals,
  toggleMealFavorite,
  deleteMeal,
  ensureFavoriteField,
} from "../../services/mealService";
import { getUserProfile } from "../../services/userService";
import { Meal } from "../../types/meal";

export default function SettingsScreen() {   // 👈 renamed HomeScreen → SettingsScreen
  const { user } = useAuth();
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [recentMeals, setRecentMeals] = useState<Meal[]>([]);
  const [todaysMeals, setTodaysMeals] = useState<Meal[]>([]);
  const [favoriteMeals, setFavoriteMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    if (!user) return;

    try {
      await ensureFavoriteField(user.uid);

      const profile = await getUserProfile(user.uid);
      setUserProfile(profile);

      const [allMeals, plannedMeals] = await Promise.all([
        getMeals(user.uid),
        getPlannedMeals(user.uid),
      ]);

      const sortedMeals = allMeals.sort(
        (a, b) =>
          new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
      );
      setRecentMeals(sortedMeals.slice(0, 5));

      const today = new Date().toISOString().split("T")[0];
      setTodaysMeals(
        plannedMeals.filter(
          (meal) => meal.plannedDate && meal.plannedDate.startsWith(today)
        )
      );

      setFavoriteMeals(allMeals.filter((meal) => meal.favorite).slice(0, 3));
    } catch (error) {
      console.error("Error loading home data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleFavoriteToggle = async (meal: Meal) => {
    if (!user) return;
    try {
      await toggleMealFavorite(meal.id!);
      await loadData();
    } catch {
      Alert.alert("Error", "Failed to update favorite");
    }
  };

  const handleDeleteMeal = async (mealId: string) => {
    if (!user) return;
    try {
      await deleteMeal(mealId);
      await loadData();
    } catch {
      Alert.alert("Error", "Failed to delete meal");
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const QuickActionCard = ({ icon, title, subtitle, onPress }: any) => (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-2xl px-4 py-5 mr-4 w-40 shadow"
    >
      <View className="w-12 h-12 rounded-full items-center justify-center mb-3 bg-blue-500">
        <Ionicons name={icon} size={22} color="white" />
      </View>
      <Text className="text-lg font-semibold text-gray-800">{title}</Text>
      <Text className="text-sm text-gray-500">{subtitle}</Text>
    </TouchableOpacity>
  );

  const StatCard = ({ icon, value, label }: any) => (
    <View className="flex-1 bg-white rounded-xl p-4 mx-1 items-center shadow">
      <Ionicons name={icon} size={22} color="#3B82F6" />
      <Text className="text-xl font-bold text-gray-800 mt-1">{value}</Text>
      <Text className="text-xs text-gray-500 text-center">{label}</Text>
    </View>
  );

  const SectionHeader = ({
    title,
    onViewAll,
  }: {
    title: string;
    onViewAll?: () => void;
  }) => (
    <View className="flex-row justify-between items-center mb-3 px-4">
      <Text className="text-xl font-bold text-gray-800">{title}</Text>
      {onViewAll && (
        <TouchableOpacity onPress={onViewAll}>
          <Text className="text-blue-500 font-semibold">View All</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Ionicons name="restaurant" size={50} color="#3B82F6" />
        <Text className="text-gray-600 mt-4">Loading your meals...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Greeting */}
      <View className="px-5 pt-8">
        <Text className="text-3xl font-bold text-gray-800 mb-1">
          {getGreeting()}!
        </Text>
        <Text className="text-base text-gray-500">
          {userProfile?.firstName || "Welcome back"} 👋
        </Text>
      </View>

      {/* Stats */}
      <View className="flex-row px-3 mt-6 mb-6">
        <StatCard icon="fast-food" value={recentMeals.length} label="Total Meals" />
        <StatCard icon="calendar" value={todaysMeals.length} label="Today's Plan" />
        <StatCard icon="heart" value={favoriteMeals.length} label="Enjoyable Meals" />
      </View>

      {/* Quick Actions */}
      <View className="mb-6">
        <Text className="text-xl font-bold text-gray-800 px-4 mb-4">
          Quick Actions
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingLeft: 16 }}
        >
          <QuickActionCard
            icon="add-circle"
            title="Add Meal"
            subtitle="Add new meal"
            onPress={() => router.push("/meals")}
          />
          <QuickActionCard
            icon="calendar-outline"
            title="Plan Meals"
            subtitle="Plan your day"
            onPress={() => router.push("/plan")}
          />
          <QuickActionCard
            icon="heart-outline"
            title="Enjoyable Meals"
            subtitle="View your meals"
            onPress={() => router.push("/favourites")}
          />
          <QuickActionCard
            icon="person-circle-outline"
            title="Profile"
            subtitle="View your profile"
            onPress={() => router.push("/profile")}
          />
        </ScrollView>
      </View>

      {/* Today's Meals */}
      {todaysMeals.length > 0 && (
        <View className="mb-6">
          <SectionHeader title="Today's Meals" onViewAll={() => router.push("/plan")} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {todaysMeals.map((meal) => (
              <View key={meal.id} className="w-72 ml-2">
                <MealCard
                  meal={meal}
                  onFavorite={() => handleFavoriteToggle(meal)}
                  onDelete={() => handleDeleteMeal(meal.id!)}
                  showActions={false}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Favorite Meals */}
      {favoriteMeals.length > 0 && (
        <View className="mb-6">
          <SectionHeader title="Your Favorites" onViewAll={() => router.push("/favourites")} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {favoriteMeals.map((meal) => (
              <View key={meal.id} className="w-72 ml-2">
                <MealCard
                  meal={meal}
                  onFavorite={() => handleFavoriteToggle(meal)}
                  onDelete={() => handleDeleteMeal(meal.id!)}
                  showActions={false}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Recent Meals */}
      {recentMeals.length > 0 && (
        <View className="mb-6">
          <SectionHeader title="Recent Meals" onViewAll={() => router.push("/meals")} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {recentMeals.map((meal) => (
              <View key={meal.id} className="w-72 ml-2">
                <MealCard
                  meal={meal}
                  onFavorite={() => handleFavoriteToggle(meal)}
                  onDelete={() => handleDeleteMeal(meal.id!)}
                  showActions={false}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Empty State */}
      {recentMeals.length === 0 && (
        <View className="items-center px-6 mt-12">
          <Ionicons name="fast-food-outline" size={64} color="#9CA3AF" />
          <Text className="text-lg font-semibold text-gray-700 mt-4">
            No Meals Yet
          </Text>
          <Text className="text-gray-500 text-center mt-1 mb-5">
            Start by adding your first meal recipe to begin your Cookify journey!
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/meals")}
            className="bg-blue-500 px-6 py-3 rounded-full flex-row items-center"
          >
            <Ionicons name="add" size={20} color="white" />
            <Text className="text-white font-semibold ml-2">
              Add Your First Meal
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View className="h-6" />
    </ScrollView>
  );
}
