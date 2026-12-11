
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { HomeStackParamList } from "../../../navigation/types";

import {
  useGetCategoriesQuery,
  useGetRecipesByCategoryQuery,
  useSearchRecipesQuery,
} from "../mealsApi";

import type { MealPreview } from "../mealTypes";
import RecipeCard from "../components/RecipeCard";

import { useAppTheme } from "../../theme/useAppTheme";
import type { AppTheme } from "../../../theme/themes";

type Props = NativeStackScreenProps<
  HomeStackParamList,
  "SearchResults"
>;

function createStyles(theme: AppTheme) {
  const colors = theme.colors;

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 32,
      gap: 12,
      backgroundColor: colors.background,
    },

    // Header
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    backButton: {
      width: 44,
      height: 44,
      justifyContent: "center",
      alignItems: "center",
      marginLeft: -8,
      borderRadius: 22,
    },
    backIcon: {
      fontSize: 34,
      color: colors.text,
      lineHeight: 38,
    },
    heading: {
      fontSize: 22,
      lineHeight: 28,
      fontWeight: "700",
      color: colors.text,
    },

    // Search
    searchContainer: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
    },
    searchIcon: {
      fontSize: 25,
      color: colors.textSecondary,
      marginRight: 12,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
      paddingVertical: 10,
    },
    clearButton: {
      width: 36,
      height: 36,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 18,
    },
    clearText: {
      fontSize: 25,
      color: colors.textSecondary,
    },

    // Categories
    categoryScroll: {
      flexGrow: 0,
    },
    categoryList: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingVertical: 4,
    },
    categoryChip: {
      minHeight: 40,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 16,
      borderRadius: 30,
      borderWidth: 1,
    },
    selectedChip: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    defaultChip: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    categoryText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },
    selectedCategoryText: {
      color: colors.primaryText,
    },
    categoryLoading: {
      height: 24,
      justifyContent: "center",
      alignItems: "flex-start",
    },
    categoryError: {
      alignItems: "center",
      gap: 8,
    },

    // Results
    resultsHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    resultsText: {
      flex: 1,
      fontSize: 13,
      color: colors.textSecondary,
    },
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
      minWidth: 48,
      minHeight: 48,
      justifyContent: "center",
      alignItems: "center",
    },
    refreshRetryText: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.danger,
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

    // Loading, Error and Empty States
    stateContainer: {
      minHeight: 180,
      justifyContent: "center",
      alignItems: "center",
      gap: 12,
    },
    stateCard: {
      minHeight: 220,
      justifyContent: "center",
      alignItems: "center",
      padding: 24,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      gap: 10,
    },
    stateIcon: {
      fontSize: 36,
      color: colors.textSecondary,
    },
    stateTitle: {
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
      textAlign: "center",
    },
    stateMessage: {
      fontSize: 13,
      lineHeight: 19,
      color: colors.textSecondary,
      textAlign: "center",
    },
    errorText: {
      fontSize: 13,
      color: colors.danger,
    },
    retryButton: {
      minHeight: 44,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 20,
      backgroundColor: colors.primary,
      borderRadius: 10,
    },
    retryText: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.primaryText,
    },
  });
}

export default function SearchResultsScreen({
  navigation,
}: Props) {
  const { theme } = useAppTheme();

  const styles = useMemo(
    () => createStyles(theme),
    [theme]
  );

  // Search input
  const [searchText, setSearchText] = useState("");

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    null
  );

  const [allCategoriesSelected, setAllCategoriesSelected] =
    useState(true);

  // Debounced search input
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const normalizedSearch = searchText.trim();

  // Debounce search input to prevent unnecessary API requests.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(normalizedSearch);
    }, 350);

    return () => clearTimeout(timer);
  }, [normalizedSearch]);

  const isSearchPending = normalizedSearch !== debouncedSearch;

  // Retrieve available categories.
  const {
    data: categoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useGetCategoriesQuery();

  const categories = categoriesData?.categories ?? [];

  // Determine the active category.
  // Explicitly selecting All disables category filtering.
  const activeCategory = allCategoriesSelected
    ? null
    : selectedCategory ?? categories[0]?.strCategory ?? null;

  // Search recipes by name.
  const {
    currentData: searchData,
    isLoading: searchLoading,
    isFetching: searchFetching,
    isError: searchError,
    refetch: refetchSearch,
  } = useSearchRecipesQuery(debouncedSearch, {
    skip: !debouncedSearch || isSearchPending,
  });

  // Retrieve category recipes only when there is no active search.
  const {
    currentData: categoryData,
    isLoading: categoryLoading,
    isFetching: categoryFetching,
    isError: categoryError,
    refetch: refetchCategory,
  } = useGetRecipesByCategoryQuery(activeCategory ?? "", {
    skip: Boolean(normalizedSearch) || !activeCategory,
  });

  // Search results
  const searchRecipes = searchData?.meals ?? [];

  // Filter search results by the selected category.
  const filteredSearchRecipes = searchRecipes.filter((recipe) => {
    // All means no category restriction.
    if (allCategoriesSelected || !activeCategory) {
      return true;
    }

    return (
      recipe.strCategory?.toLowerCase() ===
      activeCategory.toLowerCase()
    );
  });

  // Display search results or category results.
  const recipes: MealPreview[] = normalizedSearch
    ? filteredSearchRecipes
    : categoryData?.meals ?? [];

  // Determine whether the screen is performing its initial request.
  const isLoading =
    isSearchPending ||
    (normalizedSearch
      ? searchLoading
      : categoryLoading || (!activeCategory && categoriesLoading));

  // Track background refresh activity separately from initial loading.
  const isRefreshing = normalizedSearch
    ? searchFetching
    : categoryFetching;

  // Identify API errors.
  const isError = normalizedSearch ? searchError : categoryError;

  // Show an error screen only when no previously loaded results exist.
  const shouldShowError = isError && recipes.length === 0;

  // Handle category selection.
  const handleCategorySelect = (category: string | null) => {
    if (category === null) {
      setAllCategoriesSelected(true);
      setSelectedCategory(null);
      return;
    }

    setAllCategoriesSelected(false);
    setSelectedCategory(category);
  };

  // Retry failed requests.
  const handleRetry = () => {
    if (normalizedSearch) {
      refetchSearch();
    } else if (activeCategory) {
      refetchCategory();
    }
  };

  // Open recipe details.
  const handleOpenRecipe = (recipe: MealPreview) => {
    navigation.navigate("RecipeDetails", {
      recipeId: recipe.idMeal,
    });
  };

  // Restore the original category and clear the search.
  const handleResetSearch = () => {
    setSearchText("");
    setSelectedCategory(null);
    setAllCategoriesSelected(true);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style={theme.statusBar} />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            hitSlop={2}
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Back to Discover"
            accessibilityHint="Returns to the Discover screen"
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <Text style={styles.heading}>Search Recipes</Text>
        </View>

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search recipes by name"
            placeholderTextColor={theme.colors.placeholder}
            value={searchText}
            onChangeText={setSearchText}
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Search recipes by name"
            accessibilityHint="Enter a recipe name to find matching recipes"
          />

          {searchText.length > 0 && (
            <Pressable
              hitSlop={6}
              onPress={() => setSearchText("")}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              accessibilityHint="Removes the current search text"
            >
              <Text style={styles.clearText}>×</Text>
            </Pressable>
          )}
        </View>

        {/* Category Chips */}
        {categoriesLoading && categories.length === 0 ? (
          <View style={styles.categoryLoading}>
            <ActivityIndicator
              size="small"
              color={theme.colors.primary}
            />
          </View>
        ) : categoriesError && categories.length === 0 ? (
          <View style={styles.categoryError}>
            <Text style={styles.errorText}>
              Unable to load categories.
            </Text>

            <Pressable
              hitSlop={2}
              style={styles.retryButton}
              onPress={refetchCategories}
              accessibilityRole="button"
              accessibilityLabel="Retry loading categories"
            >
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            horizontal
            style={styles.categoryScroll}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {/* All Category */}
            <Pressable
              hitSlop={4}
              style={[
                styles.categoryChip,
                allCategoriesSelected
                  ? styles.selectedChip
                  : styles.defaultChip,
              ]}
              onPress={() => handleCategorySelect(null)}
              accessibilityRole="button"
              accessibilityLabel="Show all categories"
              accessibilityState={{
                selected: allCategoriesSelected,
              }}
            >
              <Text
                style={[
                  styles.categoryText,
                  allCategoriesSelected &&
                    styles.selectedCategoryText,
                ]}
              >
                All
              </Text>
            </Pressable>

            {/* Available Categories */}
            {categories.map((category) => {
              const isSelected =
                !allCategoriesSelected &&
                activeCategory === category.strCategory;

              return (
                <Pressable
                  key={category.idCategory}
                  hitSlop={4}
                  style={[
                    styles.categoryChip,
                    isSelected
                      ? styles.selectedChip
                      : styles.defaultChip,
                  ]}
                  onPress={() =>
                    handleCategorySelect(category.strCategory)
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${category.strCategory} category`}
                  accessibilityHint="Filters recipes by this category"
                  accessibilityState={{ selected: isSelected }}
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

        {/* Results Count and Refresh Indicator */}
        {!isLoading &&
          !isError &&
          (normalizedSearch || activeCategory) && (
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsText}>
                {recipes.length}{" "}
                {recipes.length === 1 ? "recipe" : "recipes"} found
                {normalizedSearch
                  ? ` for "${normalizedSearch}"`
                  : activeCategory
                    ? ` in ${activeCategory}`
                    : ""}
              </Text>

              {isRefreshing && recipes.length > 0 && (
                <ActivityIndicator
                  size="small"
                  color={theme.colors.primary}
                  accessibilityLabel="Refreshing recipes"
                />
              )}
            </View>
          )}

        {/* Initial Loading State */}
        {isLoading ? (
          <View style={styles.stateContainer}>
            <ActivityIndicator
              size="large"
              color={theme.colors.primary}
            />

            <Text style={styles.stateMessage}>
              Finding something delicious...
            </Text>
          </View>
        ) : shouldShowError ? (
          /* Error State When No Previous Results Exist */
          <View style={styles.stateCard}>
            <Text style={styles.stateIcon}>☁</Text>

            <Text style={styles.stateTitle}>
              Could not load recipes
            </Text>

            <Text style={styles.stateMessage}>
              Please check your connection and try again.
            </Text>

            <Pressable
              hitSlop={2}
              style={styles.retryButton}
              onPress={handleRetry}
              accessibilityRole="button"
              accessibilityLabel="Retry loading recipes"
            >
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        ) : !normalizedSearch && allCategoriesSelected ? (
          /* All Selected Without Search */
          <View style={styles.stateCard}>
            <Text style={styles.stateIcon}>⌕</Text>

            <Text style={styles.stateTitle}>
              Explore all recipes
            </Text>

            <Text style={styles.stateMessage}>
              Search for a recipe by name or select a category
              to discover delicious recipes.
            </Text>
          </View>
        ) : recipes.length === 0 ? (
          /* Empty Search or Category Results */
          <View style={styles.stateCard}>
            <Text style={styles.stateIcon}>⌕</Text>

            <Text style={styles.stateTitle}>
              No recipes found
            </Text>

            <Text style={styles.stateMessage}>
              Try another search or select a different category.
            </Text>

            <Pressable
              hitSlop={2}
              style={styles.retryButton}
              onPress={handleResetSearch}
              accessibilityRole="button"
              accessibilityLabel="Reset search"
              accessibilityHint="Clears the search and returns to all categories"
            >
              <Text style={styles.retryText}>
                Reset Search
              </Text>
            </Pressable>
          </View>
        ) : (
          /* Recipe Results Grid */
          <>
            {/* Keep previous results visible if a refresh fails. */}
            {isError && (
              <View style={styles.refreshWarning}>
                <Text style={styles.refreshWarningText}>
                  Unable to refresh. Showing previously loaded recipes.
                </Text>

                <Pressable
                  style={styles.refreshRetryButton}
                  onPress={handleRetry}
                  accessibilityRole="button"
                  accessibilityLabel="Retry refreshing recipes"
                >
                  <Text style={styles.refreshRetryText}>
                    Retry
                  </Text>
                </Pressable>
              </View>
            )}

            <View style={styles.recipeGrid}>
              {recipes.map((recipe) => (
                <View
                  key={recipe.idMeal}
                  style={styles.recipeCardWrapper}
                >
                  <RecipeCard
                    recipe={recipe}
                    category={
                      normalizedSearch
                        ? "Search result"
                        : activeCategory ?? undefined
                    }
                    onPress={() => handleOpenRecipe(recipe)}
                  />
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
