
import React, { useEffect, useMemo, useState } from "react";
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
import { StatusBar } from "expo-status-bar";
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
import { useAppTheme } from "../../theme/useAppTheme";
import type { AppTheme } from "../../../theme/themes";

type Props = NativeStackScreenProps<HomeStackParamList, "HomeMain">;

function createStyles(theme: AppTheme) {
  const colors = theme.colors;

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
      backgroundColor: colors.background,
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
      color: colors.text,
    },
    subtitle: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.textSecondary,
      marginTop: 4,
    },

    // Search
    searchContainer: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      paddingHorizontal: 16,
    },
    searchIcon: {
      fontSize: 27,
      color: colors.textSecondary,
      marginRight: 12,
      lineHeight: 30,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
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
      color: colors.text,
    },

    // Featured Recipe
    featuredCard: {
      height: 250,
      backgroundColor: colors.surfaceFeatured,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      elevation: theme.mode === "light" ? 2 : 0,
    },
    featuredCardPressed: {
      opacity: 0.92,
    },
    featuredContent: {
      zIndex: 1,
      flex: 1,
      justifyContent: "space-between",
      padding: 14,
    },
    featuredFooter: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: 12,
    },
    featuredDetails: {
      flex: 1,
      minWidth: 0,
      gap: 6,
    },
    featuredDetailsFallback: {
      backgroundColor: colors.surfaceSecondary,
    },
    pickBadge: {
      alignSelf: "flex-start",
      backgroundColor: colors.warning,
      color: colors.primaryText,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
      fontSize: 10,
      fontWeight: "700",
      letterSpacing: 0.5,
      overflow: "hidden",
    },
    featuredTitle: {
      fontSize: 30,
      lineHeight: 37,
      fontWeight: "800",
      color: "#FFFFFF",
      textShadowColor: "rgba(0, 0, 0, 0.65)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 2,
    },
    featuredTitleFallback: {
      color: colors.text,
    },
    featuredDescription: {
      fontSize: 15,
      lineHeight: 20,
      fontWeight: "600",
      color: "#FFFFFF",
      textShadowColor: "rgba(0, 0, 0, 0.65)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 2,
    },
    featuredDescriptionFallback: {
      color: colors.textSecondary,
    },
    viewRecipeCue: {
      minHeight: 35,
      justifyContent: "flex-end",
      flexShrink: 0,
    },
    viewRecipeText: {
      fontSize: 13,
      fontWeight: "700",
      color: "#FFFFFF",
      textShadowColor: "rgba(0, 0, 0, 0.65)",
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 2,
    },
    viewRecipeTextFallback: {
      color: colors.text,
    },
    featuredImageContainer: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: colors.surfaceSecondary,
    },
    featuredScrim: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: colors.featuredImageOverlay,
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
      backgroundColor: colors.surfaceSecondary,
    },
    fallbackText: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: "center",
    },
    featuredPlaceholder: {
      height: 250,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.surfaceFeatured,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      elevation: theme.mode === "light" ? 2 : 0,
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
      backgroundColor: colors.tint,
      borderColor: colors.primary,
    },
    defaultChip: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    vegetarianChip: {
      backgroundColor: colors.surfaceSecondary,
      borderColor: colors.border,
    },
    categoryText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },
    selectedCategoryText: {
      color: colors.text,
    },
    categoryLoading: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 12,
    },

    // Recipe Grid
    recipeSectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    recipeHeaderRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    selectedCategoryLabel: {
      color: colors.textSecondary,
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

    // Refresh Warning
    refreshWarning: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      paddingHorizontal: 10,
      backgroundColor: colors.tint,
      borderRadius: 10,
    },
    refreshWarningText: {
      flex: 1,
      fontSize: 12,
      color: colors.textSecondary,
    },
    refreshRetryButton: {
      minHeight: 48,
      minWidth: 48,
      justifyContent: "center",
      alignItems: "center",
    },
    refreshRetryText: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.danger,
    },

    // Loading, Error and Empty States
    loadingContainer: {
      minHeight: 140,
      justifyContent: "center",
      alignItems: "center",
      gap: 12,
    },
    loadingText: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
    },
    messageContainer: {
      alignItems: "center",
      padding: 18,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    errorText: {
      color: colors.danger,
      fontSize: 13,
      textAlign: "center",
    },
    retryButton: {
      minHeight: 40,
      justifyContent: "center",
      paddingHorizontal: 20,
      backgroundColor: colors.primary,
      borderRadius: 10,
    },
    retryText: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.primaryText,
    },
    emptyContainer: {
      padding: 20,
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      gap: 8,
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
    },
    emptyText: {
      fontSize: 13,
      lineHeight: 19,
      color: colors.textSecondary,
      textAlign: "center",
    },
  });
}

export default function HomeScreen({ navigation }: Props) {
  const { theme } = useAppTheme();

  const styles = useMemo(
    () => createStyles(theme),
    [theme]
  );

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

  const [cacheLoading, setCacheLoading] = useState(true);

  // Restore the previously cached Home recipe list.
  useEffect(() => {
    let isMounted = true;

    const loadCachedRecipes = async () => {
      const cachedData = await getHomeRecipeCache();

      if (isMounted) {
        setCachedHomeData(cachedData);
        setCacheLoading(false);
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

  // Restore the cached category before using the default API category.
  const activeCategory =
    selectedCategory ??
    cachedHomeData?.category ??
    (!cacheLoading ? categories[0]?.strCategory : null) ??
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

  const cachedRecipes =
    cachedHomeData && cachedHomeData.category === activeCategory
      ? cachedHomeData.recipes
      : [];

  // Prefer the latest API results and fall back to the cached list.
  const recipes =
    apiRecipes.length > 0 ? apiRecipes : cachedRecipes;

  // Only show the initial loading screen when no recipes are available.
  const isRecipeLoading =
    recipes.length === 0 &&
    (cacheLoading || recipesLoading || recipesFetching);

  // Track background refresh activity separately from initial loading.
  const isRefreshing =
    recipesFetching && recipes.length > 0;

  // Save only successful, valid API responses.
  useEffect(() => {
    let isCurrent = true;

    const updateRecipeCache = async () => {
      // Preserve the existing cache when a request fails or returns empty data.
      if (
        !activeCategory ||
        recipesError ||
        !recipesData?.meals?.length
      ) {
        return;
      }

      await saveHomeRecipeCache(
        activeCategory,
        recipesData.meals
      );

      // Retrieve the updated cache after saving.
      const updatedCache = await getHomeRecipeCache();

      if (
        isCurrent &&
        updatedCache?.category === activeCategory
      ) {
        setCachedHomeData(updatedCache);
      }
    };

    void updateRecipeCache();

    return () => {
      isCurrent = false;
    };
  }, [activeCategory, recipesData, recipesError]);

  // First recipe is used as Today's Pick.
  const featuredRecipe = recipes[0];

  // Remaining recipes are displayed in the recipe grid.
  const moreRecipes = recipes.slice(1);

  // Check whether the current featured recipe image failed.
  const featuredImageError =
    featuredRecipe?.idMeal === failedFeaturedImageId;
  const hasFeaturedImage =
    Boolean(featuredRecipe?.strMealThumb) && !featuredImageError;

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
      <StatusBar style={theme.statusBar} />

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
          accessibilityHint="Opens recipe search"
        >
          <Text style={styles.searchIcon}>⌕</Text>

          <Text style={styles.searchInput}>
            Search recipes or ingredients
          </Text>
        </Pressable>

        {/* C. Today's Pick */}
        <View style={styles.section}>
          {!featuredRecipe && isRecipeLoading ? (
            <View style={styles.featuredPlaceholder}>
              <ActivityIndicator
                size="large"
                color={theme.colors.primary}
              />
              <Text style={styles.loadingText}>
                Finding something delicious...
              </Text>
            </View>
          ) : featuredRecipe ? (
            <Pressable
              style={({ pressed }) => [
                styles.featuredCard,
                pressed && styles.featuredCardPressed,
              ]}
              onPress={() => handleOpenRecipe(featuredRecipe)}
              accessibilityRole="button"
              accessibilityLabel={`View recipe: ${featuredRecipe.strMeal}`}
              accessibilityHint="Opens the recipe details"
            >
              <View style={styles.featuredImageContainer}>
                {!featuredImageError &&
                  featuredRecipe.strMealThumb ? (
                  <>
                    <Image
                      source={{
                        uri: featuredRecipe.strMealThumb,
                      }}
                      style={styles.featuredImage}
                      resizeMode="cover"
                      onError={() =>
                        setFailedFeaturedImageId(featuredRecipe.idMeal)
                      }
                    />
                    <View
                      pointerEvents="none"
                      style={styles.featuredScrim}
                    />
                  </>
                ) : (
                  <View style={styles.featuredImageFallback}>
                    <Text style={styles.fallbackText}>
                      Image unavailable
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.featuredContent}>
                <Text style={styles.pickBadge}>
                  TODAY&apos;S PICK
                </Text>

                <View style={styles.featuredFooter}>
                  <View
                    style={[
                      styles.featuredDetails,
                      !hasFeaturedImage && styles.featuredDetailsFallback,
                    ]}
                  >
                    <Text
                      style={[
                        styles.featuredTitle,
                        !hasFeaturedImage && styles.featuredTitleFallback,
                      ]}
                      numberOfLines={3}
                    >
                      {featuredRecipe.strMeal}
                    </Text>

                    <Text
                      style={[
                        styles.featuredDescription,
                        !hasFeaturedImage &&
                          styles.featuredDescriptionFallback,
                      ]}
                      numberOfLines={2}
                    >
                      A delicious idea from our{"\n"}
                      {activeCategory} collection.
                    </Text>
                  </View>

                  <View style={styles.viewRecipeCue}>
                    <Text
                      style={[
                        styles.viewRecipeText,
                        !hasFeaturedImage && styles.viewRecipeTextFallback,
                      ]}
                    >
                      View recipe {"\u2192"}
                    </Text>
                  </View>
                </View>
              </View>
            </Pressable>
          ) : recipesError ? (
            <View style={styles.messageContainer}>
              <Text style={styles.errorText}>
                Unable to load today&apos;s pick.
              </Text>

              <Pressable
                hitSlop={4}
                style={styles.retryButton}
                onPress={refetchRecipes}
                accessibilityRole="button"
                accessibilityLabel="Retry loading today's pick"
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

          {categoriesLoading && categories.length === 0 ? (
            <View style={styles.categoryLoading}>
              <ActivityIndicator color={theme.colors.primary} />
              <Text style={styles.loadingText}>
                Loading categories...
              </Text>
            </View>
          ) : categoriesError && categories.length === 0 ? (
            <View style={styles.messageContainer}>
              <Text style={styles.errorText}>
                Unable to load recipe categories.
              </Text>

              <Pressable
                hitSlop={4}
                style={styles.retryButton}
                onPress={refetchCategories}
                accessibilityRole="button"
                accessibilityLabel="Retry loading recipe categories"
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
                    hitSlop={2}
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
                    accessibilityLabel={`Select ${category.strCategory} category`}
                    accessibilityHint="Filters the recipes by this category"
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

            <View style={styles.recipeHeaderRight}>
              {activeCategory && (
                <Text style={styles.selectedCategoryLabel}>
                  {activeCategory}
                </Text>
              )}

              {isRefreshing && (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.primary}
                  accessibilityLabel="Refreshing recipes"
                />
              )}
            </View>
          </View>

          {/* Keep previously loaded recipes when a refresh fails. */}
          {recipesError && recipes.length > 0 && (
            <View style={styles.refreshWarning}>
              <Text style={styles.refreshWarningText}>
                Unable to refresh. Showing previously loaded recipes.
              </Text>

              <Pressable
                style={styles.refreshRetryButton}
                onPress={refetchRecipes}
                accessibilityRole="button"
                accessibilityLabel="Retry refreshing recipes"
              >
                <Text style={styles.refreshRetryText}>
                  Retry
                </Text>
              </Pressable>
            </View>
          )}

          {isRecipeLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator
                size="large"
                color={theme.colors.primary}
              />
              <Text style={styles.loadingText}>
                Loading recipes...
              </Text>
            </View>
          ) : recipesError && recipes.length === 0 ? (
            <View style={styles.messageContainer}>
              <Text style={styles.errorText}>
                Unable to load recipes. Please try again.
              </Text>

              <Pressable
                hitSlop={4}
                style={styles.retryButton}
                onPress={refetchRecipes}
                accessibilityRole="button"
                accessibilityLabel="Retry loading recipes"
              >
                <Text style={styles.retryText}>Try Again</Text>
              </Pressable>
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
