import { createNativeStackNavigator } from "@react-navigation/native-stack";

import type { HomeStackParamList } from "./types";

import HomeScreen from "../features/recipes/screens/HomeScreen";
import RecipeDetailsScreen from "../features/recipes/screens/RecipeDetailsScreen";

const HomeStack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen
        name="HomeMain"
        component={HomeScreen}
      />
      <HomeStack.Screen
        name="RecipeDetails"
        component={RecipeDetailsScreen}
      />
    </HomeStack.Navigator>
  );
}