import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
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

import themeReducer, {
  type ThemeState,
} from "../features/theme/themeSlice";

import type { FavouriteRecipe } from "../features/favourites/favouriteTypes";

import { mealsApi } from "../features/recipes/mealsApi";

import { subscribeToNetworkStatus } from "../services/networkService";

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

// Persist only the selected theme mode using AsyncStorage.
const themePersistConfig: PersistConfig<ThemeState> = {
  key: "rasa-theme",
  storage: AsyncStorage,
  version: 1,
  whitelist: ["mode"],
};

// Wrap the theme reducer with Redux Persist.
const persistedThemeReducer = persistReducer(
  themePersistConfig,
  themeReducer
);

// Configure the central Redux store.
export const store = configureStore({
  reducer: {
    // Authentication remains outside Redux Persist.
    auth: authReducer,

    // Only favourites are persisted.
    favourites: persistedFavouritesReducer,

    // Only the selected theme mode is persisted.
    theme: persistedThemeReducer,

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

// Monitor network changes and notify RTK Query.
setupListeners(
  store.dispatch,
  (dispatch, { onOnline, onOffline }) => {
    // Remember the last known internet connectivity state.
    let previousOnlineStatus: boolean | null = null;

    // Subscribe to network connectivity changes.
    const unsubscribe = subscribeToNetworkStatus((status) => {
      let currentOnlineStatus: boolean | null = null;

      // A disconnected device is definitely offline.
      if (
        status.isConnected === false ||
        status.isInternetReachable === false
      ) {
        currentOnlineStatus = false;
      }

      // Both connection and internet reachability must be confirmed.
      else if (
        status.isConnected === true &&
        status.isInternetReachable === true
      ) {
        currentOnlineStatus = true;
      }

      // Ignore incomplete or unknown connectivity information.
      if (currentOnlineStatus === null) {
        return;
      }

      // Record the initial known status without triggering a refresh.
      if (previousOnlineStatus === null) {
        previousOnlineStatus = currentOnlineStatus;
        return;
      }

      // Ignore repeated events with the same connectivity status.
      if (previousOnlineStatus === currentOnlineStatus) {
        return;
      }

      // Update the previous connectivity status.
      previousOnlineStatus = currentOnlineStatus;

      // Notify RTK Query about the connectivity change.
      dispatch(
        currentOnlineStatus ? onOnline() : onOffline()
      );
    });

    // Remove the network listener when it is no longer required.
    return unsubscribe;
  }
);

// Create the persistence controller.
export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;