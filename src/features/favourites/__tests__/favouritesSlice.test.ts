
import favouritesReducer, {
  addFavourite,
  removeFavourite,
  selectFavouriteRecipes,
  selectIsFavourite,
  selectFavouriteRecipeById,
} from "../favouritesSlice";

import type { FavouriteRecipe } from "../favouriteTypes";
import type { FavouritesState } from "../favouritesSlice";

// Create a complete recipe object for testing favourite operations.
const createRecipe = (
  idMeal: string,
  strMeal: string
): FavouriteRecipe => {
  const ingredients = Object.fromEntries(
    Array.from({ length: 20 }, (_, index) => [
      `strIngredient${index + 1}`,
      null,
    ])
  );

  const measurements = Object.fromEntries(
    Array.from({ length: 20 }, (_, index) => [
      `strMeasure${index + 1}`,
      null,
    ])
  );

  return {
    idMeal,
    strMeal,
    strMealThumb: "https://example.com/recipe.jpg",
    strMealAlternate: null,
    strCategory: "Chicken",
    strArea: "Japanese",
    strInstructions: "Prepare and cook the ingredients.",
    strTags: null,
    strYoutube: null,
    strSource: null,
    strImageSource: null,
    strCreativeCommonsConfirmed: null,
    dateModified: null,
    ...ingredients,
    ...measurements,
  } as FavouriteRecipe;
};

describe("Favourites Redux Slice", () => {
  // Sample recipes used across the reducer tests.
  const recipeOne = createRecipe("52772", "Teriyaki Chicken");
  const recipeTwo = createRecipe("52773", "Chicken Curry");

  // Initial state
  it("should return the initial empty favourites state", () => {
    const state = favouritesReducer(undefined, {
      type: "unknown",
    });

    expect(state.recipesByUser).toEqual({});
  });

  // Adding favourites
  it("should add a recipe to a user's favourites", () => {
    const state = favouritesReducer(
      undefined,
      addFavourite({
        userId: 1,
        recipe: recipeOne,
      })
    );

    expect(state.recipesByUser["1"]).toEqual([recipeOne]);
  });

  // Preventing duplicate favourites
  it("should prevent duplicate favourite entries", () => {
    let state = favouritesReducer(
      undefined,
      addFavourite({
        userId: 1,
        recipe: recipeOne,
      })
    );

    state = favouritesReducer(
      state,
      addFavourite({
        userId: 1,
        recipe: recipeOne,
      })
    );

    expect(state.recipesByUser["1"]).toHaveLength(1);
  });

  // Updating an existing favourite
  it("should update an existing favourite recipe", () => {
    const updatedRecipe = createRecipe(
      "52772",
      "Updated Teriyaki Chicken"
    );

    let state = favouritesReducer(
      undefined,
      addFavourite({
        userId: 1,
        recipe: recipeOne,
      })
    );

    state = favouritesReducer(
      state,
      addFavourite({
        userId: 1,
        recipe: updatedRecipe,
      })
    );

    expect(state.recipesByUser["1"]).toHaveLength(1);
    expect(state.recipesByUser["1"][0].strMeal).toBe(
      "Updated Teriyaki Chicken"
    );
  });

  // Removing favourites
  it("should remove a recipe from favourites", () => {
    let state = favouritesReducer(
      undefined,
      addFavourite({
        userId: 1,
        recipe: recipeOne,
      })
    );

    state = favouritesReducer(
      state,
      removeFavourite({
        userId: 1,
        recipeId: "52772",
      })
    );

    expect(state.recipesByUser["1"]).toEqual([]);
  });

  // Keeping favourites separate for different users
  it("should keep favourites separate for different users", () => {
    let state = favouritesReducer(
      undefined,
      addFavourite({
        userId: 1,
        recipe: recipeOne,
      })
    );

    state = favouritesReducer(
      state,
      addFavourite({
        userId: 2,
        recipe: recipeTwo,
      })
    );

    expect(state.recipesByUser["1"]).toEqual([recipeOne]);
    expect(state.recipesByUser["2"]).toEqual([recipeTwo]);
  });

  // Rejecting invalid user IDs when adding favourites
  it("should ignore invalid user IDs when adding favourites", () => {
    const state = favouritesReducer(
      undefined,
      addFavourite({
        userId: 0,
        recipe: recipeOne,
      })
    );

    expect(state.recipesByUser).toEqual({});
  });

  // Rejecting invalid user IDs when removing favourites
  it("should ignore invalid user IDs when removing favourites", () => {
    const initialState: FavouritesState = {
      recipesByUser: {
        "1": [recipeOne],
      },
    };

    const state = favouritesReducer(
      initialState,
      removeFavourite({
        userId: -1,
        recipeId: "52772",
      })
    );

    expect(state.recipesByUser["1"]).toEqual([recipeOne]);
  });
});

describe("Favourite Selectors", () => {
  // Prepare a saved recipe and authenticated user state.
  const recipe = createRecipe("52772", "Teriyaki Chicken");

  const initialFavouriteState: FavouritesState = {
    recipesByUser: {
      "1": [recipe],
    },
  };

  const rootState = {
    auth: {
      userId: 1,
    },
    favourites: initialFavouriteState,
  };

  // Retrieving the current user's favourites
  it("should return favourites belonging to the current user", () => {
    expect(selectFavouriteRecipes(rootState)).toEqual([recipe]);
  });

  // Handling unauthenticated users
  it("should return an empty list when no user is authenticated", () => {
    const state = {
      auth: {
        userId: null,
      },
      favourites: initialFavouriteState,
    };

    expect(selectFavouriteRecipes(state)).toEqual([]);
  });

  // Checking whether a recipe is saved
  it("should identify whether a recipe is a favourite", () => {
    expect(
      selectIsFavourite(rootState, "52772")
    ).toBe(true);

    expect(
      selectIsFavourite(rootState, "52773")
    ).toBe(false);
  });

  // Retrieving complete favourite recipe details
  it("should retrieve a complete favourite recipe by ID", () => {
    expect(
      selectFavouriteRecipeById(rootState, "52772")
    ).toEqual(recipe);
  });

  // Handling recipes that are not saved
  it("should return undefined when the requested recipe is not saved", () => {
    expect(
      selectFavouriteRecipeById(rootState, "99999")
    ).toBeUndefined();
  });
});
