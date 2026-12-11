import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../../../navigation/types";

import { useAppSelector } from "../../../store/hooks";

import {
  useGetCategoriesQuery,
  useGetRecipesByCategoryQuery,
} from "../mealsApi";

import type { MealPreview } from "../mealTypes";
import {
  getHomeRecipeCache,
  saveHomeRecipeCache,
  type CachedHomeRecipeList,
} from "../recipeCache";

import RecipeCard from "../components/RecipeCard";

type Props = NativeStackScreenProps<HomeStackParamList, "HomeMain">;

export default function HomeScreen({ navigation }: Props) {

  // Retrieve the authenticated user's first name.
  const firstName = useAppSelector(
    (state) => state.auth.firstName
  );

  const [selectedCategory, setSelectedCategory] = useState<
    string | null
  >(null);

  const [failedFeaturedImageId, setFailedFeaturedImageId] =
    useState<string | null>(null);

  const [cachedHomeData, setCachedHomeData] =
    useState<CachedHomeRecipeList | null>(null);

  // Restore the last cached Home recipe list when the screen opens.
  useEffect(() => {
    let isMounted = true;

    const loadCachedRecipes = async () => {
      const cachedData = await getHomeRecipeCache();

      if (isMounted) {
        setCachedHomeData(cachedData);
      }
    };

    void loadCachedRecipes();

    return () => {
      isMounted = false;
    };
  }, []);

  // Retrieve available recipe categories.
  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useGetCategoriesQuery();

  const categories = categoriesData?.categories ?? [];
  const displayedCategories = categories.filter(
    (category) => category.strCategory !== "Vegetarian"
  );

  const vegetarianCategory = categories.find(
    (category) => category.strCategory === "Vegetarian"
  );

  if (vegetarianCategory) {
    displayedCategories.splice(6, 0, vegetarianCategory);
  }

  // Use the cached category when the categories API is unavailable.
  const activeCategory =
    selectedCategory ??
    categories[0]?.strCategory ??
    cachedHomeData?.category ??
    null;

  // Retrieve recipes belonging to the selected category.
  const {
    currentData: recipesData,
    isLoading: recipesLoading,
    isFetching: recipesFetching,
    isError: recipesError,
    refetch: refetchRecipes,
  } = useGetRecipesByCategoryQuery(
    activeCategory ?? "",
    {
      skip: !activeCategory,
    }
  );

  const apiRecipes = recipesData?.meals ?? [];

  const cachedRecipesForCategory =
    cachedHomeData?.category === activeCategory
      ? cachedHomeData.recipes
      : [];

  // Prefer fresh API results and fall back to the matching cached list.
  const recipes =
    apiRecipes.length > 0 ? apiRecipes : cachedRecipesForCategory;

  // Save only non-empty API results; the cache utility validates the data.
  useEffect(() => {
    if (!activeCategory || apiRecipes.length === 0) {
      return;
    }

    void saveHomeRecipeCache(activeCategory, apiRecipes);
  }, [activeCategory, recipesData]);

  // First recipe is used as Today's Pick.
  const featuredRecipe = recipes[0];

  // Remaining recipes are displayed in the recipe grid.
  const moreRecipes = recipes.slice(1);

  // Check whether the current featured recipe image failed.
  const featuredImageError =
    featuredRecipe?.idMeal === failedFeaturedImageId;

  // Handle recipe selection.
  const handleOpenRecipe = (recipe: MealPreview) => {
    navigation.navigate("RecipeDetails", {
      recipeId: recipe.idMeal,
    });
  };

  // Handle category selection.
  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* A. Top Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.greeting}>
              Hello {firstName || "there"}!
            </Text>

            <Text style={styles.subtitle}>
              What are we cooking today?
            </Text>
          </View>
        </View>

        {/* B. Recipe Search Bar */}
        <Pressable
          style={styles.searchContainer}
          onPress={() => navigation.navigate("SearchResults")}
          accessibilityRole="button"
          accessibilityLabel="Search recipes or ingredients"
        >
          <Text style={styles.searchIcon}>⌕</Text>

          <Text style={styles.searchInput}>
            Search recipes or ingredients
          </Text>
        </Pressable>

        {/* C. Today's Pick */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Today&apos;s Pick</Text>

          {!featuredRecipe &&
            (recipesLoading || recipesFetching) ? (
            <View style={styles.featuredPlaceholder}>
              <ActivityIndicator
                size="large"
                color="#F79A19"
              />
              <Text style={styles.loadingText}>
                Finding something delicious...
              </Text>
            </View>
          ) : featuredRecipe ? (
            <View style={styles.featuredCard}>
              {/* Featured Recipe Information */}
              <View style={styles.featuredContent}>
                <View>
                  <Text style={styles.pickBadge}>
                    TODAY&apos;S PICK
                  </Text>

                  <Text
                    style={styles.featuredTitle}
                    numberOfLines={3}
                  >
                    {featuredRecipe.strMeal}
                  </Text>

                  <Text style={styles.featuredDescription} numberOfLines={2}>
                    A delicious idea from our {activeCategory} collection.
                  </Text>
                </View>

                <Pressable
                  style={styles.viewRecipeButton}
                  onPress={() => handleOpenRecipe(featuredRecipe)}
                  accessibilityRole="button"
                >
                  <Text style={styles.viewRecipeText}>
                    View Recipe
                  </Text>
                </Pressable>
              </View>

              {/* Featured Recipe Image */}
              <View style={styles.featuredImageContainer}>
                {!featuredImageError &&
                  featuredRecipe.strMealThumb ? (
                  <Image
                    source={{
                      uri: featuredRecipe.strMealThumb,
                    }}
                    style={styles.featuredImage}
                    resizeMode="cover"
                    onError={() =>
                      setFailedFeaturedImageId(featuredRecipe.idMeal)
                    }
                    accessibilityLabel={featuredRecipe.strMeal}
                  />
                ) : (
                  <View style={styles.featuredImageFallback}>
                    <Text style={styles.fallbackText}>
                      Image unavailable
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ) : recipesError ? (
            <View style={styles.messageContainer}>
              <Text style={styles.errorText}>
                Unable to load today&apos;s pick.
              </Text>

              <Pressable
                style={styles.retryButton}
                onPress={refetchRecipes}
              >
                <Text style={styles.retryText}>Try Again</Text>
              </Pressable>
            </View>
          ) : activeCategory ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                No featured recipe is available in this category.
              </Text>
            </View>
          ) : null}
        </View>

        {/* D. Browse by Category */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>
            Browse by category
          </Text>

          {categoriesLoading ? (
            <View style={styles.categoryLoading}>
              <ActivityIndicator color="#F79A19" />
              <Text style={styles.loadingText}>
                Loading categories...
              </Text>
            </View>
          ) : categoriesError ? (
            <View style={styles.messageContainer}>
              <Text style={styles.errorText}>
                Unable to load recipe categories.
              </Text>

              <Pressable
                style={styles.retryButton}
                onPress={refetchCategories}
              >
                <Text style={styles.retryText}>Try Again</Text>
              </Pressable>
            </View>
          ) : categories.length === 0 ? (
            <Text style={styles.emptyText}>
              No categories are currently available.
            </Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
            >
              {displayedCategories.map((category) => {
                const isSelected =
                  activeCategory === category.strCategory;

                const isVegetarian =
                  category.strCategory === "Vegetarian";

                return (
                  <Pressable
                    key={category.idCategory}
                    style={[
                      styles.categoryChip,
                      isSelected
                        ? styles.selectedChip
                        : isVegetarian
                          ? styles.vegetarianChip
                          : styles.defaultChip,
                    ]}
                    onPress={() =>
                      handleCategorySelect(category.strCategory)
                    }
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: isSelected,
                    }}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        isSelected && styles.selectedCategoryText,
                      ]}
                    >
                      {category.strCategory}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* E. Popular Recipes */}
        <View style={styles.section}>
          <View style={styles.recipeSectionHeader}>
            <Text style={styles.sectionHeading}>
              Popular this week
            </Text>

            {activeCategory && (
              <Text style={styles.selectedCategoryLabel}>
                {activeCategory}
              </Text>
            )}
          </View>

          {recipesError && recipes.length === 0 ? (
            <View style={styles.messageContainer}>
              <Text style={styles.errorText}>
                Unable to load recipes. Please try again.
              </Text>

              <Pressable
                style={styles.retryButton}
                onPress={refetchRecipes}
              >
                <Text style={styles.retryText}>Try Again</Text>
              </Pressable>
            </View>
          ) : recipes.length === 0 &&
            (recipesLoading || recipesFetching) ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator
                size="large"
                color="#F79A19"
              />
              <Text style={styles.loadingText}>
                Loading recipes...
              </Text>
            </View>
          ) : recipes.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>
                No recipes found
              </Text>
              <Text style={styles.emptyText}>
                There are no recipes available in this category.
                Try selecting another category.
              </Text>
            </View>
          ) : moreRecipes.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                That&apos;s all the recipes available in this category.
                Try another category for more ideas.
              </Text>
            </View>
          ) : (
            <View style={styles.recipeGrid}>
              {moreRecipes.map((recipe) => (
                <View
                  key={recipe.idMeal}
                  style={styles.recipeCardWrapper}
                >
                  <RecipeCard
                    recipe={recipe}
                    category={activeCategory ?? undefined}
                    onPress={() => handleOpenRecipe(recipe)}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF8EC",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFF8EC",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 24,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: "#34251F",
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#746B63",
    marginTop: 4,
  },

  // Search
  searchContainer: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9DED1",
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  searchIcon: {
    fontSize: 27,
    color: "#746B63",
    marginRight: 12,
    lineHeight: 30,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#34251F",
    paddingVertical: 10,
  },

  // Sections
  section: {
    gap: 12,
  },
  sectionHeading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    color: "#34251F",
  },

  // Featured Recipe
  featuredCard: {
    flexDirection: "row",
    height: 225,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9DED1",
    overflow: "hidden",
    elevation: 2,
  },
  featuredContent: {
    flex: 1,
    justifyContent: "flex-start",
    padding: 14,
    gap: 12,
  },
  pickBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#FFE52A",
    color: "#34251F",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
    overflow: "hidden",
    marginBottom: 10,
  },
  featuredTitle: {
    height: 78,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "700",
    color: "#34251F",
  },
  featuredDescription: {
    fontSize: 12,
    lineHeight: 17,
    color: "#746B63",
    marginTop: 7,
  },
  viewRecipeButton: {
    alignSelf: "stretch",
    maxWidth: 150,
    minHeight: 35,
    marginTop: "auto",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
    backgroundColor: "#F79A19",
    borderRadius: 8,
  },
  viewRecipeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#34251F",
  },
  featuredImageContainer: {
    flex: 1,
    minHeight: 180,
    backgroundColor: "#F1F5DB",
  },
  featuredImage: {
    width: "100%",
    height: "100%",
  },
  featuredImageFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    backgroundColor: "#F1F5DB",
  },
  fallbackText: {
    fontSize: 12,
    color: "#746B63",
    textAlign: "center",
  },
  featuredPlaceholder: {
    height: 225,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9DED1",
    elevation: 2,
    gap: 12,
  },

  // Categories
  categoryList: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    borderRadius: 30,
    borderWidth: 1,
  },
  selectedChip: {
    backgroundColor: "#FFEEE0",
    borderColor: "#F79A19",
  },
  defaultChip: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E9DED1",
  },
  vegetarianChip: {
    backgroundColor: "#F1F5DB",
    borderColor: "#E9DED1",
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#34251F",
  },
  selectedCategoryText: {
    color: "#34251F",
  },
  categoryLoading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
  },

  // Recipe grid
  recipeSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectedCategoryLabel: {
    color: "#746B63",
    fontSize: 12,
    fontWeight: "600",
  },
  recipeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 16,
  },
  recipeCardWrapper: {
    width: "48%",
    minHeight: 190,
  },

  // Loading, error and empty states
  loadingContainer: {
    minHeight: 140,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: "#746B63",
    textAlign: "center",
  },
  messageContainer: {
    alignItems: "center",
    padding: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9DED1",
    gap: 12,
  },
  errorText: {
    color: "#CF0F0F",
    fontSize: 13,
    textAlign: "center",
  },
  retryButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: "#F79A19",
    borderRadius: 10,
  },
  retryText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#34251F",
  },
  emptyContainer: {
    padding: 20,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9DED1",
    borderRadius: 16,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#34251F",
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
    color: "#746B63",
    textAlign: "center",
  },
});