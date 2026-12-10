import type { NavigatorScreenParams } from "@react-navigation/native";

// Authentication navigation
export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
};

// Home navigation
export type HomeStackParamList = {
  HomeMain: undefined;
  RecipeDetails: {
    recipeId: string;
  };
};

// Favourites navigation
export type FavouritesStackParamList = {
  FavouritesList: undefined;
  RecipeDetails: {
    recipeId: string;
  };
};

// Bottom tab navigation
export type MainTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList>;
  Favourites: NavigatorScreenParams<FavouritesStackParamList>;
};

// Root navigation
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

// Registers the root param list so useNavigation() and navigation.navigate()
// are type-checked against the route definitions above.
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}