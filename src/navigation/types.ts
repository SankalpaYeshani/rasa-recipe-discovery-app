import type { NavigatorScreenParams } from "@react-navigation/native";

// Authentication navigation
export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
};

// Home navigation
export type HomeStackParamList = {
  Home: undefined;
  RecipeDetails: {
    recipeId: string;
  };
};

// Favourites navigation
export type FavouritesStackParamList = {
  Favourites: undefined;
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