import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Alert,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "expo-router";
import MealCard from "../../components/MealCard";
import {
  toggleMealFavorite,
  deleteMeal,
  ensureFavoriteField,
  mealColRef,
} from "../../services/mealService";
import { Meal } from "../../types/meal";
import { onSnapshot, query, where } from "firebase/firestore";

export default function FavouritesScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [favoriteMeals, setFavoriteMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const handleFavoriteToggle = async (meal: Meal) => {
    if (!user) return;

    try {
      await toggleMealFavorite(meal.id!);
    } catch (error) {
      Alert.alert("Error", "Failed to update favorite");
    }
  };

  const handleDeleteMeal = async (mealId: string) => {
    if (!user) return;

    try {
      await deleteMeal(mealId);
    } catch (error) {
      Alert.alert("Error", "Failed to delete meal");
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (user) {
      try {
        await ensureFavoriteField(user.uid);
      } catch (error) {
        console.error("Migration error:", error);
      }
    }
    setRefreshing(false);
  };

  useEffect(() => {
    if (!user) return;

    let unsubscribe: (() => void) | null = null;

    const setupListener = async () => {
      try {
        setLoading(true);

        await ensureFavoriteField(user.uid);

        const favoriteMealsQuery = query(
          mealColRef,
          where("userId", "==", user.uid),
          where("favorite", "==", true)
        );

        unsubscribe = onSnapshot(
          favoriteMealsQuery,
          (snapshot) => {
            const favorites = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            })) as Meal[];

            setFavoriteMeals(favorites);
            setLoading(false);
          },
          (error) => {
            console.error("Favorites listener error:", error);
            setLoading(false);
          }
        );
      } catch (error) {
        console.error("Setup listener error:", error);
        setLoading(false);
      }
    };

    setupListener();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  const EmptyState = () => (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 32,
        paddingTop: 100,
      }}
    >
      <MaterialIcons name="favorite-border" size={80} color="#9CA3AF" />
      <Text
        style={{
          fontSize: 24,
          fontWeight: "bold",
          color: "#374151",
          marginTop: 24,
          marginBottom: 12,
          textAlign: "center",
        }}
      >
        Still No Enjoyable Meal, Add Some!
      </Text>
      <Text
        style={{
          fontSize: 16,
          color: "#6B7280",
          textAlign: "center",
          lineHeight: 24,
          marginBottom: 32,
        }}
      >
        Tap the heart on any meal to save it to your favorites. Your best
        meals will appear here!
      </Text>
      <TouchableOpacity
        onPress={() => router.push("/meals")}
        style={{
          backgroundColor: "#3B82F6",
          paddingHorizontal: 24,
          paddingVertical: 12,
          borderRadius: 24,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <MaterialIcons name="restaurant" size={20} color="white" />
        <Text
          style={{
            color: "white",
            fontWeight: "600",
            marginLeft: 8,
          }}
        >
          Check your Meals
        </Text>
      </TouchableOpacity>
    </View>
  );

  const HeaderStats = () => (
    <View
      style={{
        backgroundColor: "white",
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 4,
            }}
          >
            {favoriteMeals.length}
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: "#6B7280",
            }}
          >
            Favorite {favoriteMeals.length === 1 ? "Meal" : "Meals"}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: "#FEE2E2",
            padding: 16,
            borderRadius: 20,
          }}
        >
          <MaterialIcons name="favorite" size={32} color="#EF4444" />
        </View>
      </View>

      {favoriteMeals.length > 0 && (
        <View
          style={{
            flexDirection: "row",
            marginTop: 16,
            paddingTop: 16,
            borderTopWidth: 1,
            borderTopColor: "#E5E7EB",
          }}
        >
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontSize: 16, fontWeight: "bold", color: "#111827" }}>
              {favoriteMeals.filter((m) => m.mealType === "breakfast").length}
            </Text>
            <Text style={{ fontSize: 12, color: "#6B7280" }}>Breakfast</Text>
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontSize: 16, fontWeight: "bold", color: "#111827" }}>
              {favoriteMeals.filter((m) => m.mealType === "lunch").length}
            </Text>
            <Text style={{ fontSize: 12, color: "#6B7280" }}>Lunch</Text>
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontSize: 16, fontWeight: "bold", color: "#111827" }}>
              {favoriteMeals.filter((m) => m.mealType === "dinner").length}
            </Text>
            <Text style={{ fontSize: 12, color: "#6B7280" }}>Dinner</Text>
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontSize: 16, fontWeight: "bold", color: "#111827" }}>
              {favoriteMeals.filter((m) => m.mealType === "snack").length}
            </Text>
            <Text style={{ fontSize: 12, color: "#6B7280" }}>Snacks</Text>
          </View>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F9FAFB",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <MaterialIcons name="favorite" size={48} color="#EF4444" />
        <Text style={{ color: "#374151", marginTop: 16 }}>
          Loading favorites...
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      {/* Header */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 24,
          paddingBottom: 16,
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: "#111827",
            marginBottom: 8,
          }}
        >
          Enjoyable Meals
        </Text>
        <Text
          style={{
            fontSize: 16,
            color: "#6B7280",
          }}
        >
          Tired of takeout? This collection of delicious, simple recipes is for you.
        </Text>
      </View>

      {favoriteMeals.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={favoriteMeals}
          keyExtractor={(item) => item.id!}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListHeaderComponent={<HeaderStats />}
          renderItem={({ item }) => (
            <MealCard
              meal={item}
              onFavorite={() => handleFavoriteToggle(item)}
              onDelete={() => handleDeleteMeal(item.id!)}
            />
          )}
          contentContainerStyle={{
            paddingBottom: 20,
          }}
        />
      )}
    </View>
  );
}
