
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import type { MainTabParamList } from "./types";

import HomeStackNavigator from "./HomeStackNavigator";
import FavouritesStackNavigator from "./FavouritesStackNavigator";

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#EF493D",
        tabBarInactiveTintColor: "#746B63",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E9DED1",
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          title: "Home",
        }}
      />

      <Tab.Screen
        name="Favourites"
        component={FavouritesStackNavigator}
        options={{
          title: "Favourites",
        }}
      />
    </Tab.Navigator>
  );
}
