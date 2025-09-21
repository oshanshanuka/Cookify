import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  FlatList,
  Modal,
  RefreshControl,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import {
  getMeals,
  getPlannedMeals,
  createMeal,
  deleteMeal,
} from "../../services/mealService";
import { Meal } from "../../types/meal";
import { useRouter } from "expo-router";
import MealCard from "../../components/MealCard";

export default function PlanScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [availableMeals, setAvailableMeals] = useState<Meal[]>([]);
  const [plannedMeals, setPlannedMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showMealSelector, setShowMealSelector] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedMealType, setSelectedMealType] = useState<
    "breakfast" | "lunch" | "dinner" | "teatime"
  >("breakfast");

  // New theme colors (blue)
  const colors = {
    primary: "#3B82F6", // Blue
    background: "#F3F4F6", // Light gray
    card: "#FFFFFF",
    text: "#1F2937", // Dark gray
    textSecondary: "#6B7280",
    border: "#E5E7EB",
  };

  const loadData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const [meals, planned] = await Promise.all([
        getMeals(user.uid),
        getPlannedMeals(user.uid),
      ]);
      setAvailableMeals(meals);
      setPlannedMeals(planned);
    } catch (error) {
      Alert.alert("Error", "Unable to load your meal planner.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const planMeal = async (meal: Meal) => {
    if (!user) return;

    Alert.alert(
      "Plan This Meal",
      `Do you want to schedule "${meal.title}" for ${selectedMealType} on ${new Date(
        selectedDate
      ).toLocaleDateString()}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            setShowMealSelector(false);
            try {
              const plannedMealData: Meal = {
                ...meal,
                id: undefined,
                plannedDate: selectedDate + "T12:00:00.000Z",
                mealType: selectedMealType,
                isPlanned: true,
                date: selectedDate + "T12:00:00.000Z",
                userId: user.uid,
              };
              await createMeal(plannedMealData);
              await loadData();
            } catch {
              Alert.alert("Error", "Failed to plan your meal.");
            }
          },
        },
      ]
    );
  };

  const removePlannedMeal = async (plannedMealId: string) => {
    if (!user) return;
    try {
      await deleteMeal(plannedMealId);
      await loadData();
    } catch {
      Alert.alert("Error", "Unable to remove planned meal.");
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const getWeekDates = () => {
    const today = new Date();
    const week = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      week.push({
        date: date.toISOString().split("T")[0],
        dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
        dayNumber: date.getDate(),
        isToday: i === 0,
      });
    }
    return week;
  };

  const getMealsForDate = (date: string) =>
    plannedMeals.filter(
      (meal) => meal.plannedDate && meal.plannedDate.startsWith(date)
    );

  const getMealsForDateAndType = (date: string, mealType: string) =>
    plannedMeals.filter(
      (meal) =>
        meal.plannedDate &&
        meal.plannedDate.startsWith(date) &&
        meal.mealType === mealType
    );

  // Changed meal types (Snack → Tea Time)
  const mealTypes = [
    { key: "breakfast", name: "Breakfast", icon: "free-breakfast" },
    { key: "lunch", name: "Lunch", icon: "lunch-dining" },
    { key: "dinner", name: "Dinner", icon: "dinner-dining" },
    { key: "teatime", name: "Tea Time", icon: "local-cafe" },
  ];

  const WeekCalendar = () => (
    <View style={{ marginBottom: 20 }}>
      <Text
        style={{
          fontSize: 20,
          fontWeight: "bold",
          color: colors.text,
          marginBottom: 16,
          paddingHorizontal: 16,
        }}
      >
        Weekly Planner
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: "row", paddingLeft: 16 }}>
          {getWeekDates().map((day) => (
            <TouchableOpacity
              key={day.date}
              onPress={() => setSelectedDate(day.date)}
              style={{
                backgroundColor:
                  day.date === selectedDate ? colors.primary : colors.card,
                borderRadius: 16,
                padding: 16,
                marginRight: 12,
                minWidth: 80,
                alignItems: "center",
                borderWidth: day.isToday ? 2 : 0,
                borderColor: colors.primary + "50",
              }}
            >
              <Text
                style={{
                  color: day.date === selectedDate ? "white" : colors.text,
                  fontSize: 12,
                  fontWeight: "600",
                  marginBottom: 4,
                }}
              >
                {day.dayName}
              </Text>
              <Text
                style={{
                  color: day.date === selectedDate ? "white" : colors.text,
                  fontSize: 18,
                  fontWeight: "bold",
                }}
              >
                {day.dayNumber}
              </Text>
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    getMealsForDate(day.date).length > 0
                      ? day.date === selectedDate
                        ? "white"
                        : colors.primary
                      : "transparent",
                  marginTop: 4,
                }}
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const MealPlanSection = ({ mealType, icon, name }: any) => {
    const mealsForType = getMealsForDateAndType(selectedDate, mealType);

    return (
      <View
        style={{
          backgroundColor: colors.card,
          marginHorizontal: 16,
          marginBottom: 16,
          borderRadius: 16,
          padding: 16,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <MaterialIcons name={icon} size={24} color={colors.primary} />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: colors.text,
                marginLeft: 8,
              }}
            >
              {name}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              setSelectedMealType(mealType);
              setShowMealSelector(true);
            }}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 20,
              padding: 8,
            }}
          >
            <MaterialIcons name="add" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {mealsForType.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {mealsForType.map((meal) => (
              <View key={meal.id} style={{ width: 250, marginRight: 12 }}>
                <MealCard
                  meal={meal}
                  onDelete={() => removePlannedMeal(meal.id!)}
                  showActions={false}
                />
              </View>
            ))}
          </ScrollView>
        ) : (
          <View
            style={{
              padding: 20,
              alignItems: "center",
              borderStyle: "dashed",
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 12,
            }}
          >
            <MaterialIcons
              name="restaurant"
              size={32}
              color={colors.textSecondary}
            />
            <Text
              style={{
                color: colors.textSecondary,
                marginTop: 8,
                textAlign: "center",
              }}
            >
              No {name.toLowerCase()} planned for today
            </Text>
          </View>
        )}
      </View>
    );
  };

  const MealSelectorModal = () => (
    <Modal visible={showMealSelector} animationType="slide">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            padding: 16,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              color: colors.text,
            }}
          >
            Pick a Meal
          </Text>
          <TouchableOpacity onPress={() => setShowMealSelector(false)}>
            <MaterialIcons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {availableMeals.length > 0 ? (
          <FlatList
            data={availableMeals}
            keyExtractor={(item) => item.id!}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => planMeal(item)}
                style={{ marginBottom: 8 }}
              >
                <MealCard meal={item} showActions={false} />
              </TouchableOpacity>
            )}
            contentContainerStyle={{ padding: 16 }}
          />
        ) : (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 32,
            }}
          >
            <MaterialIcons
              name="restaurant-menu"
              size={64}
              color={colors.textSecondary}
            />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: colors.text,
                marginTop: 16,
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              No meals available yet
            </Text>
            <TouchableOpacity
              onPress={() => {
                setShowMealSelector(false);
                router.push("/(dashboard)/meals/new");
              }}
              style={{
                backgroundColor: colors.primary,
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 24,
              }}
            >
              <Text style={{ color: "white", fontWeight: "600" }}>
                Add Your First Meal
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <MaterialIcons name="calendar-today" size={48} color={colors.primary} />
        <Text style={{ color: colors.text, marginTop: 16 }}>
          Loading your planner...
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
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
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Weekly Planner
          </Text>
          <Text style={{ fontSize: 16, color: colors.textSecondary }}>
            Organize and schedule your meals with ease
          </Text>
        </View>

        <WeekCalendar />

        {/* Quick Actions */}
        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: 16,
            marginBottom: 24,
          }}
        >
          <TouchableOpacity
            onPress={() => router.push("/(dashboard)/meals/new")}
            style={{
              backgroundColor: colors.primary,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 24,
              marginRight: 12,
            }}
          >
            <MaterialIcons name="add" size={20} color="white" />
            <Text
              style={{
                color: "white",
                fontWeight: "600",
                marginLeft: 8,
              }}
            >
              Create Meal
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push("/(dashboard)/meals")}
            style={{
              backgroundColor: colors.card,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <MaterialIcons name="restaurant" size={20} color={colors.primary} />
            <Text
              style={{
                color: colors.primary,
                fontWeight: "600",
                marginLeft: 8,
              }}
            >
              Browse Meals
            </Text>
          </TouchableOpacity>
        </View>

        {/* Meal Plan Sections */}
        {mealTypes.map((type) => (
          <MealPlanSection
            key={type.key}
            mealType={type.key}
            icon={type.icon}
            name={type.name}
          />
        ))}
      </ScrollView>

      <MealSelectorModal />
    </View>
  );
}
