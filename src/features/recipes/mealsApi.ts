import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import type {
  CategoriesResponse,
  MealsResponse,
  MealSearchResponse,
  MealDetailsResponse,
} from "./mealTypes";

export const mealsApi = createApi({
  reducerPath: "mealsApi",

  // Configure the TheMealDB API connection.
  baseQuery: fetchBaseQuery({
    baseUrl: "https://www.themealdb.com/api/json/v1/1/",
  }),

  // Automatically refresh active queries when connectivity returns.
  refetchOnReconnect: true,

  endpoints: (builder) => ({
    // Retrieve all recipe categories.
    getCategories: builder.query<CategoriesResponse, void>({
      query: () => "categories.php",
    }),

    // Retrieve recipes belonging to a category.
    getRecipesByCategory: builder.query<MealsResponse, string>({
      query: (category) => ({
        url: "filter.php",
        params: { c: category },
      }),
    }),

    // Search recipes by name.
    searchRecipes: builder.query<MealSearchResponse, string>({
      query: (recipeName) => ({
        url: "search.php",
        params: { s: recipeName },
      }),
    }),

    // Retrieve complete recipe details using its ID.
    getRecipeDetails: builder.query<MealDetailsResponse, string>({
      query: (mealId) => ({
        url: "lookup.php",
        params: { i: mealId },
      }),
    }),
  }),
});

// Export automatically generated RTK Query hooks.
export const {
  useGetCategoriesQuery,
  useGetRecipesByCategoryQuery,
  useSearchRecipesQuery,
  useGetRecipeDetailsQuery,
  useLazyGetRecipeDetailsQuery,
} = mealsApi;