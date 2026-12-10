
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import type { FavouriteRecipe } from "./favouriteTypes";

// Favourites Redux state interface.
export interface FavouritesState {
  recipes: FavouriteRecipe[];
}

// Initial favourites state.
const initialState: FavouritesState = {
  recipes: [],
};

const favouritesSlice = createSlice({
  name: "favourites",
  initialState,

  reducers: {
    // Add a recipe to favourites.
    addFavourite: (
      state,
      action: PayloadAction<FavouriteRecipe>
    ) => {
      const recipe = action.payload;

      // Check whether this recipe already exists.
      const existingIndex = state.recipes.findIndex(
        (item) => item.idMeal === recipe.idMeal
      );

      if (existingIndex === -1) {
        // Add only when it is not already saved.
        state.recipes.push(recipe);
      } else {
        // Update existing recipe information without creating duplicates.
        state.recipes[existingIndex] = recipe;
      }
    },

    // Remove a recipe using its unique ID.
    removeFavourite: (
      state,
      action: PayloadAction<string>
    ) => {
      state.recipes = state.recipes.filter(
        (recipe) => recipe.idMeal !== action.payload
      );
    },
  },
});

// Export Redux actions.
export const {
  addFavourite,
  removeFavourite,
} = favouritesSlice.actions;

// Select all favourite recipes.
export const selectFavouriteRecipes = (
  state: { favourites: FavouritesState }
) => state.favourites.recipes;

// Check whether a recipe is already a favourite.
export const selectIsFavourite = (
  state: { favourites: FavouritesState },
  recipeId: string
) =>
  state.favourites.recipes.some(
    (recipe) => recipe.idMeal === recipeId
  );

// Export reducer.
export default favouritesSlice.reducer;
