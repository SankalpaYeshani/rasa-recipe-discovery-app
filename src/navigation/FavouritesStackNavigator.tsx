
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import type { FavouritesStackParamList } from "./types";

import FavouritesScreen from "../features/favourites/screens/FavouritesScreen";
import RecipeDetailsScreen from "../features/recipes/screens/RecipeDetailsScreen";

const FavouritesStack =
  createNativeStackNavigator<FavouritesStackParamList>();

export default function FavouritesStackNavigator() {
  return (
    <FavouritesStack.Navigator screenOptions={{ headerShown: false }}>
      <FavouritesStack.Screen
        name="FavouritesList"
        component={FavouritesScreen}
      />
      <FavouritesStack.Screen
        name="RecipeDetails"
        component={RecipeDetailsScreen}
      />
    </FavouritesStack.Navigator>
  );
}
