
import { getMealIngredients } from "../ingredients";
import type { MealDetails } from "../../features/recipes/mealTypes";

// Create a complete recipe object with empty ingredient fields by default.
const createMeal = (
  overrides: Partial<MealDetails> = {}
): MealDetails => {
  const ingredientFields: Record<string, string | null> = {};
  const measurementFields: Record<string, string | null> = {};

  for (let index = 1; index <= 20; index++) {
    ingredientFields[`strIngredient${index}`] = null;
    measurementFields[`strMeasure${index}`] = null;
  }

  return {
    idMeal: "52772",
    strMeal: "Teriyaki Chicken",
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
    ...ingredientFields,
    ...measurementFields,
    ...overrides,
  } as MealDetails;
};

describe("getMealIngredients", () => {
  // Verify that ingredients are paired with their corresponding measurements.
  it("should return correctly paired ingredients and measurements", () => {
    const meal = createMeal({
      strIngredient1: "Chicken",
      strMeasure1: "500g",
      strIngredient2: "Soy Sauce",
      strMeasure2: "2 tbsp",
      strIngredient3: "Ginger",
      strMeasure3: "1 tsp",
    });

    const result = getMealIngredients(meal);

    expect(result).toEqual([
      { ingredient: "Chicken", measurement: "500g" },
      { ingredient: "Soy Sauce", measurement: "2 tbsp" },
      { ingredient: "Ginger", measurement: "1 tsp" },
    ]);
  });

  // Verify that unnecessary spaces are removed from ingredient data.
  it("should trim whitespace from ingredients and measurements", () => {
    const meal = createMeal({
      strIngredient1: "  Chicken  ",
      strMeasure1: "  500g  ",
    });

    const result = getMealIngredients(meal);

    expect(result).toEqual([
      { ingredient: "Chicken", measurement: "500g" },
    ]);
  });

  // Verify that missing measurements are represented as null.
  it("should return null when an ingredient has no measurement", () => {
    const meal = createMeal({
      strIngredient1: "Chicken",
      strMeasure1: null,
    });

    const result = getMealIngredients(meal);

    expect(result).toEqual([
      { ingredient: "Chicken", measurement: null },
    ]);
  });

  // Verify that empty and whitespace-only ingredients are ignored.
  it("should skip empty and whitespace-only ingredients", () => {
    const meal = createMeal({
      strIngredient1: "",
      strMeasure1: "100g",
      strIngredient2: "   ",
      strMeasure2: "2 tbsp",
      strIngredient3: "Chicken",
      strMeasure3: "500g",
    });

    const result = getMealIngredients(meal);

    expect(result).toEqual([
      { ingredient: "Chicken", measurement: "500g" },
    ]);
  });

  // Verify that gaps in ingredient fields do not affect pairing.
  it("should preserve correct pairings when ingredient fields have gaps", () => {
    const meal = createMeal({
      strIngredient1: "Chicken",
      strMeasure1: "500g",
      strIngredient2: null,
      strMeasure2: "100g",
      strIngredient3: "Rice",
      strMeasure3: "2 cups",
    });

    const result = getMealIngredients(meal);

    expect(result).toEqual([
      { ingredient: "Chicken", measurement: "500g" },
      { ingredient: "Rice", measurement: "2 cups" },
    ]);
  });

  // Verify that a recipe without ingredients returns an empty array.
  it("should return an empty array when no ingredients are available", () => {
    const meal = createMeal();

    const result = getMealIngredients(meal);

    expect(result).toEqual([]);
  });

  // Verify that incomplete API responses do not cause runtime errors.
  it("should safely handle missing ingredient and measurement fields", () => {
    const incompleteMeal = {
      idMeal: "52772",
      strMeal: "Teriyaki Chicken",
      strIngredient1: "Chicken",
      strIngredient2: undefined,
      strMeasure1: undefined,
    } as unknown as MealDetails;

    const result = getMealIngredients(incompleteMeal);

    expect(result).toEqual([
      { ingredient: "Chicken", measurement: null },
    ]);
  });

  // Verify that the utility processes all 20 supported ingredient fields.
  it("should process all 20 ingredient fields", () => {
    const meal = createMeal({
      strIngredient1: "Ingredient 1",
      strMeasure1: "100g",
      strIngredient20: "Ingredient 20",
      strMeasure20: "200g",
    });

    const result = getMealIngredients(meal);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      ingredient: "Ingredient 1",
      measurement: "100g",
    });
    expect(result[1]).toEqual({
      ingredient: "Ingredient 20",
      measurement: "200g",
    });
  });
});
