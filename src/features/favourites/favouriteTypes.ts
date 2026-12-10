
import type { MealDetails } from "../recipes/mealTypes";

// A favourite stores the complete recipe information.
// This provides the information needed for recipe cards
// and will support offline details persistence in Issue #11.
export type FavouriteRecipe = MealDetails;
