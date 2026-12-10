
import type { MealDetails } from "../features/recipes/mealTypes";

// Represents one ingredient and its measurement.
export interface MealIngredient {
  ingredient: string;
  measurement: string | null;
}

// Extract ingredients and measurements from a MealDetails object.
export function getMealIngredients(
  meal: MealDetails
): MealIngredient[] {
  const ingredients: MealIngredient[] = [];

  // TheMealDB provides up to 20 ingredient fields.
  for (let index = 1; index <= 20; index++) {
    const ingredientKey =
      `strIngredient${index}` as keyof MealDetails;

    const measurementKey =
      `strMeasure${index}` as keyof MealDetails;

    const ingredientValue = meal[ingredientKey];
    const measurementValue = meal[measurementKey];

    const ingredient =
      typeof ingredientValue === "string"
        ? ingredientValue.trim()
        : "";

    const measurement =
      typeof measurementValue === "string"
        ? measurementValue.trim()
        : "";

    // Ignore empty ingredient entries.
    if (!ingredient) {
      continue;
    }

    ingredients.push({
      ingredient,
      measurement: measurement || null,
    });
  }

  return ingredients;
}
