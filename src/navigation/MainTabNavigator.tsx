
import {
  BottomTabBar,
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { View, StyleSheet } from "react-native";

import type { MainTabParamList } from "./types";

import HomeStackNavigator from "./HomeStackNavigator";
import FavouritesStackNavigator from "./FavouritesStackNavigator";
import ProfileStackNavigator from "./ProfileStackNavigator";

import OfflineBanner from "../components/OfflineBanner";
import { useAppTheme } from "../features/theme/useAppTheme";

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  const { theme } = useAppTheme();

  const styles = StyleSheet.create({
    tabBarContainer: {
      backgroundColor: theme.colors.background,
    },
  });

  return (
    <Tab.Navigator
      // Display the offline notification above the bottom navigation.
      tabBar={(props) => (
        <View style={styles.tabBarContainer}>
          <OfflineBanner />

          <BottomTabBar {...props} />
        </View>
      )}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textSecondary,

        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },

        tabBarItemStyle: {
          minHeight: 48,
          justifyContent: "center",
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      }}
    >
      {/* Discover Tab */}
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          tabBarLabel: "Discover",
          tabBarAccessibilityLabel: "Discover recipes",
          tabBarIcon: ({ color, size }) => (
            <Feather name="compass" size={size} color={color} />
          ),
        }}
      />

      {/* Saved Tab */}
      <Tab.Screen
        name="Favourites"
        component={FavouritesStackNavigator}
        options={{
          tabBarLabel: "Saved",
          tabBarAccessibilityLabel: "Saved favourite recipes",
          tabBarIcon: ({ color, size }) => (
            <Feather name="heart" size={size} color={color} />
          ),
        }}
      />

      {/* Profile Tab */}
      <Tab.Screen
        name="Profile"
        component={ProfileStackNavigator}
        options={{
          tabBarLabel: "Profile",
          tabBarAccessibilityLabel: "User profile and settings",
          tabBarIcon: ({ color, size }) => (
            <Feather name="user" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
