
import { configureStore } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

import type { PersistConfig } from "redux-persist";

import authReducer from "../features/auth/authSlice";

import favouritesReducer, {
  type FavouritesState,
} from "../features/favourites/favouritesSlice";

import type { FavouriteRecipe } from "../features/favourites/favouriteTypes";

import { mealsApi } from "../features/recipes/mealsApi";

// Validate persisted recipe information before restoring it.
function isFavouriteRecipe(
  value: unknown
): value is FavouriteRecipe {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const recipe = value as Record<string, unknown>;

  // Check the essential recipe fields.
  if (
    typeof recipe.idMeal !== "string" ||
    typeof recipe.strMeal !== "string"
  ) {
    return false;
  }

  // The recipe properties must contain only strings or null values.
  return Object.values(recipe).every(
    (item) => item === null || typeof item === "string"
  );
}

// Validate and restore previously persisted favourites.
const migrateFavourites: NonNullable<
  PersistConfig<FavouritesState>["migrate"]
> = async (persistedState) => {
  // Start with the initial state when no saved state exists.
  if (!persistedState) {
    return persistedState;
  }

  const storedState = persistedState as unknown as Record<
    string,
    unknown
  >;

  const storedRecipesByUser = storedState.recipesByUser;

  // Replace an invalid favourites collection with an empty collection.
  if (
    typeof storedRecipesByUser !== "object" ||
    storedRecipesByUser === null ||
    Array.isArray(storedRecipesByUser)
  ) {
    return {
      ...storedState,
      recipesByUser: {},
    } as unknown as typeof persistedState;
  }

  const validRecipesByUser: Record<
    string,
    FavouriteRecipe[]
  > = {};

  // Restore only valid user IDs and valid recipe records.
  Object.entries(
    storedRecipesByUser as Record<string, unknown>
  ).forEach(([userId, recipes]) => {
    if (!/^[1-9]\d*$/.test(userId) || !Array.isArray(recipes)) {
      return;
    }

    validRecipesByUser[userId] =
      recipes.filter(isFavouriteRecipe);
  });

  return {
    ...storedState,
    recipesByUser: validRecipesByUser,
  } as unknown as typeof persistedState;
};

// Persist only the favourites state using AsyncStorage.
const favouritesPersistConfig: PersistConfig<FavouritesState> = {
  key: "rasa-favourites",
  storage: AsyncStorage,
  version: 1,
  whitelist: ["recipesByUser"],
  migrate: migrateFavourites,
};

// Wrap the favourites reducer with Redux Persist.
const persistedFavouritesReducer = persistReducer(
  favouritesPersistConfig,
  favouritesReducer
);

// Configure the central Redux store.
export const store = configureStore({
  reducer: {
    // Authentication remains outside Redux Persist.
    auth: authReducer,

    // Only favourites are persisted.
    favourites: persistedFavouritesReducer,

    // RTK Query cache remains outside Redux Persist.
    [mealsApi.reducerPath]: mealsApi.reducer,
  },

  // Preserve RTK Query middleware and Redux Persist compatibility.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          FLUSH,
          REHYDRATE,
          PAUSE,
          PERSIST,
          PURGE,
          REGISTER,
        ],
      },
    }).concat(mealsApi.middleware),
});

// Create the persistence controller.
export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
