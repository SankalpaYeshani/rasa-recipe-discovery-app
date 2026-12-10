
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import type { FavouriteRecipe } from "./favouriteTypes";

// Favourites are stored separately for each authenticated user.
export interface FavouritesState {
  recipesByUser: Record<string, FavouriteRecipe[]>;
}

interface FavouritesRootState {
  auth: {
    userId: number | null;
  };
  favourites: FavouritesState;
}

interface AddFavouritePayload {
  userId: number;
  recipe: FavouriteRecipe;
}

interface RemoveFavouritePayload {
  userId: number;
  recipeId: string;
}

const initialState: FavouritesState = {
  recipesByUser: {},
};

const emptyFavourites: FavouriteRecipe[] = [];

const favouritesSlice = createSlice({
  name: "favourites",
  initialState,

  reducers: {
    // Add or update a favourite for the specified user.
    addFavourite: (
      state,
      action: PayloadAction<AddFavouritePayload>
    ) => {
      const { userId, recipe } = action.payload;

      if (!Number.isInteger(userId) || userId <= 0) {
        return;
      }

      const userKey = String(userId);

      if (!state.recipesByUser[userKey]) {
        state.recipesByUser[userKey] = [];
      }

      const userRecipes = state.recipesByUser[userKey];

      const existingIndex = userRecipes.findIndex(
        (item) => item.idMeal === recipe.idMeal
      );

      if (existingIndex === -1) {
        userRecipes.push(recipe);
      } else {
        userRecipes[existingIndex] = recipe;
      }
    },

    // Remove a favourite belonging to the specified user.
    removeFavourite: (
      state,
      action: PayloadAction<RemoveFavouritePayload>
    ) => {
      const { userId, recipeId } = action.payload;

      if (!Number.isInteger(userId) || userId <= 0) {
        return;
      }

      const userKey = String(userId);
      const userRecipes = state.recipesByUser[userKey];

      if (!userRecipes) {
        return;
      }

      state.recipesByUser[userKey] = userRecipes.filter(
        (recipe) => recipe.idMeal !== recipeId
      );
    },
  },
});

export const {
  addFavourite,
  removeFavourite,
} = favouritesSlice.actions;

// Retrieve favourites belonging to the authenticated user.
export const selectFavouriteRecipes = (
  state: FavouritesRootState
): FavouriteRecipe[] => {
  const userId = state.auth.userId;

  if (userId === null) {
    return emptyFavourites;
  }

  return (
    state.favourites.recipesByUser[String(userId)] ??
    emptyFavourites
  );
};

// Check whether a recipe is saved by the authenticated user.
export const selectIsFavourite = (
  state: FavouritesRootState,
  recipeId: string
): boolean => {
  const userId = state.auth.userId;

  if (userId === null) {
    return false;
  }

  const userRecipes =
    state.favourites.recipesByUser[String(userId)] ?? [];

  return userRecipes.some(
    (recipe) => recipe.idMeal === recipeId
  );
};

// Retrieve a complete favourite recipe by ID for the current user.
export const selectFavouriteRecipeById = (
  state: FavouritesRootState,
  recipeId: string
): FavouriteRecipe | undefined => {
  const userId = state.auth.userId;

  if (userId === null) {
    return undefined;
  }

  const userRecipes =
    state.favourites.recipesByUser[String(userId)] ?? [];

  return userRecipes.find(
    (recipe) => recipe.idMeal === recipeId
  );
};

export default favouritesSlice.reducer;
