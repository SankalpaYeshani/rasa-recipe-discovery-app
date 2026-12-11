
import AsyncStorage from "@react-native-async-storage/async-storage";

import type { MealPreview } from "./mealTypes";

// Storage key for the last successfully loaded Home recipe list.
const HOME_RECIPE_CACHE_KEY = "@rasa/home-recipe-list";

// Structure of the cached Home recipe information.
export interface CachedHomeRecipeList {
  category: string;
  recipes: MealPreview[];
  cachedAt: string;
}

// Check whether a value is an object.
function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Validate an individual recipe before caching or restoring it.
function isMealPreview(value: unknown): value is MealPreview {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.idMeal === "string" &&
    value.idMeal.trim().length > 0 &&
    typeof value.strMeal === "string" &&
    typeof value.strMealThumb === "string" &&
    (value.strArea === undefined ||
      value.strArea === null ||
      typeof value.strArea === "string") &&
    (value.strCountry === undefined ||
      value.strCountry === null ||
      typeof value.strCountry === "string")
  );
}

// Remove duplicate recipes using their unique recipe IDs.
function removeDuplicateRecipes(
  recipes: MealPreview[]
): MealPreview[] {
  const uniqueRecipes = new Map<string, MealPreview>();

  recipes.forEach((recipe) => {
    if (!uniqueRecipes.has(recipe.idMeal)) {
      uniqueRecipes.set(recipe.idMeal, recipe);
    }
  });

  return Array.from(uniqueRecipes.values());
}

// Save the last successfully loaded Home recipe list.
export async function saveHomeRecipeCache(
  category: string,
  recipes: MealPreview[]
): Promise<void> {
  try {
    const validCategory = category.trim();

    // Do not overwrite existing cached data with invalid or empty results.
    if (
      !validCategory ||
      !Array.isArray(recipes) ||
      recipes.length === 0 ||
      !recipes.every(isMealPreview)
    ) {
      return;
    }

    // Remove duplicate recipe entries.
    const uniqueRecipes = removeDuplicateRecipes(recipes);

    if (uniqueRecipes.length === 0) {
      return;
    }

    // Prepare the information to store locally.
    const cacheData: CachedHomeRecipeList = {
      category: validCategory,
      recipes: uniqueRecipes,
      cachedAt: new Date().toISOString(),
    };

    // Save the latest valid recipe list in AsyncStorage.
    await AsyncStorage.setItem(
      HOME_RECIPE_CACHE_KEY,
      JSON.stringify(cacheData)
    );
  } catch (error) {
    // Storage failures should not crash the application.
    console.warn("Unable to save Home recipe cache:", error);
  }
}

// Retrieve the previously cached Home recipe list.
export async function getHomeRecipeCache(): Promise<CachedHomeRecipeList | null> {
  try {
    const storedData = await AsyncStorage.getItem(
      HOME_RECIPE_CACHE_KEY
    );

    // No cached information exists.
    if (!storedData) {
      return null;
    }

    let parsedData: unknown;

    try {
      parsedData = JSON.parse(storedData);
    } catch {
      // Remove corrupted JSON data.
      await AsyncStorage.removeItem(HOME_RECIPE_CACHE_KEY);
      return null;
    }

    // Validate the cached structure.
    if (
      !isRecord(parsedData) ||
      typeof parsedData.category !== "string" ||
      !Array.isArray(parsedData.recipes)
    ) {
      await AsyncStorage.removeItem(HOME_RECIPE_CACHE_KEY);
      return null;
    }

    // Keep only valid recipe records.
    const validRecipes = parsedData.recipes.filter(
      isMealPreview
    );

    // Return null when no valid recipes remain.
    if (validRecipes.length === 0) {
      return null;
    }

    // Restore a clean cache with duplicate entries removed.
    return {
      category: parsedData.category,
      recipes: removeDuplicateRecipes(validRecipes),
      cachedAt:
        typeof parsedData.cachedAt === "string"
          ? parsedData.cachedAt
          : "",
    };
  } catch (error) {
    // Handle local storage errors safely.
    console.warn("Unable to retrieve Home recipe cache:", error);
    return null;
  }
}

// Clear the cached Home recipe list.
export async function clearHomeRecipeCache(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HOME_RECIPE_CACHE_KEY);
  } catch (error) {
    console.warn("Unable to clear Home recipe cache:", error);
  }
}
