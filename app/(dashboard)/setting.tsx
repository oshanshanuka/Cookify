import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "expo-router";
import { getUserProfile } from "../../services/userService";

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      if (user) {
        try {
          const profile = await getUserProfile(user.uid);
          setUserProfile(profile);
        } catch (error) {
          console.error("Error loading profile:", error);
        }
      }
    };
    loadProfile();
  }, [user]);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
            router.replace("/login");
          } catch (error) {
            Alert.alert("Error", "Failed to sign out");
          }
        },
      },
    ]);
  };

  const Section = ({ title, children }: any) => (
    <View style={{ marginBottom: 28 }}>
      <Text
        style={{
          fontSize: 15,
          fontWeight: "700",
          color: "#9CA3AF",
          marginBottom: 12,
          paddingHorizontal: 20,
          textTransform: "uppercase",
        }}
      >
        {title}
      </Text>
      <View
        style={{
          backgroundColor: "white",
          marginHorizontal: 16,
          borderRadius: 14,
          overflow: "hidden",
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 4,
          elevation: 2,
        }}
      >
        {children}
      </View>
    </View>
  );

  const Item = ({
    icon,
    title,
    subtitle,
    onPress,
    rightElement,
    isLast,
  }: any) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: "#E5E7EB",
      }}
      disabled={!onPress}
    >
      <View
        style={{
          backgroundColor: "#3B82F6",
          width: 40,
          height: 40,
          borderRadius: 20,
          justifyContent: "center",
          alignItems: "center",
          marginRight: 16,
        }}
      >
        <MaterialIcons name={icon} size={22} color="white" />
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
          }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            style={{
              fontSize: 13,
              color: "#6B7280",
              marginTop: 2,
            }}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {rightElement}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      {/* Header with Settings title top-left */}
      <View
        style={{
          paddingTop: 50,
          paddingBottom: 20,
          paddingHorizontal: 20,
          backgroundColor: "white",
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: "800",
            color: "#111827",
          }}
        >
          Settings
        </Text>
      </View>

      {/* Profile Section */}
      <View
        style={{
          padding: 20,
          alignItems: "center",
        }}
      >
        <View
          style={{
            width: 90,
            height: 90,
            borderRadius: 45,
            backgroundColor: "#3B82F6",
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <MaterialIcons name="person" size={45} color="white" />
        </View>

        <Text
          style={{
            fontSize: 22,
            fontWeight: "700",
            color: "#111827",
            marginBottom: 4,
          }}
        >
          {userProfile?.firstName && userProfile?.lastName
            ? `${userProfile.firstName} ${userProfile.lastName}`
            : "Cookify User"}
        </Text>

        <Text
          style={{
            fontSize: 14,
            color: "#6B7280",
          }}
        >
          {user?.email}
        </Text>
      </View>

      {/* Account Section */}
      <Section title="Account">
        <Item
          icon="person"
          title="Edit Profile"
          subtitle="Update your personal information"
          onPress={() => router.push("/profile")}
        />
        <Item
          icon="security"
          title="Privacy & Security"
          subtitle="Manage your account security"
          onPress={() =>
            Alert.alert("Coming Soon", "This feature will be available soon")
          }
          isLast
        />
      </Section>

      {/* App Settings */}
      <Section title="App Settings">
        <Item
          icon="notifications"
          title="Notifications"
          subtitle={
            notificationsEnabled
              ? "Push notifications enabled"
              : "Push notifications disabled"
          }
          rightElement={
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: "#D1D5DB", true: "#3B82F6" }} // Blue when ON
              thumbColor="white"
            />
          }
          isLast
        />
      </Section>

      {/* Support */}
      <Section title="Support">
        <Item
          icon="help"
          title="Help & FAQ"
          subtitle="Get answers to common questions"
          onPress={() =>
            Alert.alert("Help", "Contact us at support@cookify.com")
          }
        />
        <Item
          icon="feedback"
          title="Send Feedback"
          subtitle="Help us improve Cookify"
          onPress={() =>
            Alert.alert(
              "Feedback",
              "Thanks for using Cookify! Send feedback to feedback@cookify.com"
            )
          }
        />
        <Item
          icon="info"
          title="About Cookify"
          subtitle="Version 1.0.0"
          onPress={() =>
            Alert.alert(
              "About Cookify",
              "Cookify v1.0.0\n\nYour smart meal companion.\nDeveloped with ❤️ for food lovers."
            )
          }
          isLast
        />
      </Section>

      {/* Sign Out */}
      <View style={{ marginHorizontal: 16, marginBottom: 32 }}>
        <TouchableOpacity
          onPress={handleLogout}
          style={{
            backgroundColor: "#EF4444",
            paddingVertical: 16,
            borderRadius: 12,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MaterialIcons name="logout" size={20} color="white" />
          <Text
            style={{
              color: "white",
              fontSize: 16,
              fontWeight: "600",
              marginLeft: 8,
            }}
          >
            Log Out
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
