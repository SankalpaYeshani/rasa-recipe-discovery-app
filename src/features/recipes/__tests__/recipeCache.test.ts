
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  saveHomeRecipeCache,
  getHomeRecipeCache,
  clearHomeRecipeCache,
} from "../recipeCache";

import type { MealPreview } from "../mealTypes";

// Use the AsyncStorage mock to avoid depending on a physical device.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

const CACHE_KEY = "@rasa/home-recipe-list";

// Create valid recipe preview data for cache tests.
const createRecipe = (
  idMeal: string,
  strMeal: string
): MealPreview => ({
  idMeal,
  strMeal,
  strMealThumb: "https://example.com/recipe.jpg",
  strArea: "Japanese",
  strCountry: "Japan",
});

describe("Home Recipe Cache", () => {
  // Sample recipes used across cache tests.
  const recipeOne = createRecipe("52772", "Teriyaki Chicken");
  const recipeTwo = createRecipe("52773", "Chicken Curry");

  // Reset storage and mocks before each test.
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // Saving valid recipe data
  it("should save a successfully loaded recipe list", async () => {
    await saveHomeRecipeCache("  Chicken  ", [
      recipeOne,
      recipeTwo,
    ]);

    const storedData = await AsyncStorage.getItem(CACHE_KEY);
    const parsedData = JSON.parse(storedData ?? "{}");

    expect(parsedData.category).toBe("Chicken");
    expect(parsedData.recipes).toEqual([
      recipeOne,
      recipeTwo,
    ]);
    expect(parsedData.cachedAt).toEqual(expect.any(String));
  });

  // Preventing duplicate recipes
  it("should remove duplicate recipes before saving", async () => {
    await saveHomeRecipeCache("Chicken", [
      recipeOne,
      recipeTwo,
      recipeOne,
    ]);

    const result = await getHomeRecipeCache();

    expect(result?.recipes).toEqual([
      recipeOne,
      recipeTwo,
    ]);
    expect(result?.recipes).toHaveLength(2);
  });

  // Preserving existing cache when an empty response is received
  it("should preserve existing cache when an empty recipe list is received", async () => {
    await saveHomeRecipeCache("Chicken", [recipeOne]);

    const previousCache = await AsyncStorage.getItem(CACHE_KEY);

    await saveHomeRecipeCache("Seafood", []);

    const currentCache = await AsyncStorage.getItem(CACHE_KEY);

    expect(currentCache).toBe(previousCache);
  });

  // Rejecting invalid recipe data without overwriting valid cache
  it("should preserve existing cache when invalid recipe data is received", async () => {
    await saveHomeRecipeCache("Chicken", [recipeOne]);

    const previousCache = await AsyncStorage.getItem(CACHE_KEY);

    await saveHomeRecipeCache("Seafood", [
      {
        idMeal: "",
        strMeal: "Invalid Recipe",
        strMealThumb: "",
      } as MealPreview,
    ]);

    const currentCache = await AsyncStorage.getItem(CACHE_KEY);

    expect(currentCache).toBe(previousCache);
  });

  // Retrieving previously saved recipes
  it("should retrieve the cached recipe list", async () => {
    await saveHomeRecipeCache("Chicken", [
      recipeOne,
      recipeTwo,
    ]);

    const result = await getHomeRecipeCache();

    expect(result).not.toBeNull();
    expect(result?.category).toBe("Chicken");
    expect(result?.recipes).toEqual([
      recipeOne,
      recipeTwo,
    ]);
  });

  // Handling missing cached data
  it("should return null when no cached recipe list exists", async () => {
    const result = await getHomeRecipeCache();

    expect(result).toBeNull();
  });

  // Removing corrupted cached JSON
  it("should remove corrupted JSON and return null", async () => {
    await AsyncStorage.setItem(CACHE_KEY, "{invalid-json");

    const result = await getHomeRecipeCache();

    expect(result).toBeNull();
    expect(await AsyncStorage.getItem(CACHE_KEY)).toBeNull();
  });

  // Filtering invalid recipes and removing duplicates during retrieval
  it("should restore only valid and unique recipes", async () => {
    const storedData = {
      category: "Chicken",
      recipes: [
        recipeOne,
        recipeOne,
        {
          idMeal: "",
          strMeal: "Invalid Recipe",
          strMealThumb: "",
        },
        recipeTwo,
      ],
      cachedAt: "2026-12-11T10:00:00.000Z",
    };

    await AsyncStorage.setItem(
      CACHE_KEY,
      JSON.stringify(storedData)
    );

    const result = await getHomeRecipeCache();

    expect(result?.recipes).toEqual([
      recipeOne,
      recipeTwo,
    ]);
    expect(result?.recipes).toHaveLength(2);
  });

  // Handling cached lists without any valid recipes
  it("should return null when no valid cached recipes remain", async () => {
    const storedData = {
      category: "Chicken",
      recipes: [
        {
          idMeal: "",
          strMeal: "Invalid Recipe",
          strMealThumb: "",
        },
      ],
      cachedAt: "",
    };

    await AsyncStorage.setItem(
      CACHE_KEY,
      JSON.stringify(storedData)
    );

    const result = await getHomeRecipeCache();

    expect(result).toBeNull();
  });

  // Restoring cache when the timestamp is missing
  it("should use an empty timestamp when cachedAt is missing", async () => {
    const storedData = {
      category: "Chicken",
      recipes: [recipeOne],
    };

    await AsyncStorage.setItem(
      CACHE_KEY,
      JSON.stringify(storedData)
    );

    const result = await getHomeRecipeCache();

    expect(result?.cachedAt).toBe("");
    expect(result?.recipes).toEqual([recipeOne]);
  });

  // Clearing locally cached recipes
  it("should remove the cached recipe list", async () => {
    await saveHomeRecipeCache("Chicken", [recipeOne]);

    await clearHomeRecipeCache();

    expect(await AsyncStorage.getItem(CACHE_KEY)).toBeNull();
  });

  // Handling storage failures without crashing the application
  it("should safely handle storage errors when retrieving cached recipes", async () => {
    jest.spyOn(AsyncStorage, "getItem").mockRejectedValue(
      new Error("Storage unavailable")
    );

    jest.spyOn(console, "warn").mockImplementation(() => {});

    const result = await getHomeRecipeCache();

    expect(result).toBeNull();
    expect(console.warn).toHaveBeenCalled();
  });
});
