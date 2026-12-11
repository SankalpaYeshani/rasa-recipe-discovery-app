
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Image,
  ActivityIndicator,
  StyleSheet,
  Share,
  Linking,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type {
  HomeStackParamList,
  FavouritesStackParamList,
} from "../../../navigation/types";

import { useGetRecipeDetailsQuery } from "../mealsApi";
import { getMealIngredients } from "../../../utils/ingredients";
import type { MealDetails } from "../mealTypes";

import FavouriteHeart from "../components/FavouriteHeart";

import {
  useAppDispatch,
  useAppSelector,
} from "../../../store/hooks";

import {
  addFavourite,
  removeFavourite,
  selectIsFavourite,
  selectFavouriteRecipeById,
} from "../../favourites/favouritesSlice";

import { useAppTheme } from "../../theme/useAppTheme";
import type { AppTheme } from "../../../theme/themes";

// The screen can be opened from either the Home or Favourites stack.
type Props =
  | NativeStackScreenProps<HomeStackParamList, "RecipeDetails">
  | NativeStackScreenProps<FavouritesStackParamList, "RecipeDetails">;

function createStyles(theme: AppTheme) {
  const colors = theme.colors;

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },

    scrollContent: {
      paddingBottom: 32,
    },

    // Hero
    heroContainer: {
      width: "100%",
      aspectRatio: 4 / 3,
      backgroundColor: colors.surfaceSecondary,
      position: "relative",
    },

    heroImage: {
      width: "100%",
      height: "100%",
    },

    heroFallback: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 10,
    },

    fallbackText: {
      color: colors.textSecondary,
      fontSize: 13,
    },

    heroHeader: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 16,
    },

    heroActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },

    heroActionButton: {
      width: 44,
      height: 44,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 22,
      backgroundColor:
        theme.mode === "light"
          ? "rgba(255,255,255,0.95)"
          : "rgba(43,31,26,0.95)",
      borderWidth: 1,
      borderColor: colors.border,
      elevation: 2,
    },

    // Main Content
    content: {
      paddingHorizontal: 20,
      paddingTop: 20,
      gap: 24,
    },

    overviewSection: {
      gap: 10,
    },

    badgeContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 8,
    },

    badge: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 20,
    },

    areaBadge: {
      backgroundColor: colors.primary,
    },

    categoryBadge: {
      backgroundColor: colors.primary,
    },

    tagBadge: {
      backgroundColor: colors.primary,
      borderWidth: 1,
      borderColor: colors.primary,
    },

    badgeText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.primaryText,
    },

    tagText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.primaryText,
    },

    recipeTitle: {
      fontSize: 26,
      lineHeight: 32,
      fontWeight: "800",
      letterSpacing: -0.5,
      color: colors.text,
    },

    recipeDescription: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.textSecondary,
    },

    // Sections
    section: {
      gap: 12,
    },

    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    sectionTitle: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: "700",
      color: colors.text,
    },

    sectionSubtitle: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
    },

    // Ingredients
    ingredientsCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      overflow: "hidden",
    },

    ingredientRow: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },

    ingredientBorder: {
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },

    ingredientInfo: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },

    ingredientName: {
      flex: 1,
      fontSize: 15,
      lineHeight: 22,
      color: colors.text,
    },

    checkedIngredient: {
      color: colors.textSecondary,
      textDecorationLine: "line-through",
    },

    measurement: {
      maxWidth: "40%",
      fontSize: 14,
      lineHeight: 20,
      fontWeight: "600",
      color: colors.textSecondary,
      textAlign: "right",
    },

    // Instructions
    instructionsContainer: {
      gap: 12,
    },

    instructionCard: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
      padding: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
    },

    stepNumber: {
      width: 28,
      height: 28,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 14,
      backgroundColor: colors.primary,
    },

    stepNumberText: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.primaryText,
    },

    instructionText: {
      flex: 1,
      fontSize: 15,
      lineHeight: 23,
      color: colors.text,
    },

    // Optional Links
    linkButton: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
    },

    linkText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },

    // Information Messages
    infoCard: {
      padding: 18,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
    },

    infoText: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.textSecondary,
      textAlign: "center",
    },

    // Loading and Error Screens
    stateScreen: {
      flex: 1,
      justifyContent: "center",
      backgroundColor: colors.background,
    },

    stateContainer: {
      alignItems: "center",
      padding: 24,
      gap: 14,
    },

    stateTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
      textAlign: "center",
    },

    stateMessage: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.textSecondary,
      textAlign: "center",
    },

    retryButton: {
      minHeight: 46,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
      backgroundColor: colors.primary,
      borderRadius: 12,
    },

    retryText: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.primaryText,
    },

    backTextButton: {
      padding: 12,
    },

    backText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.textSecondary,
    },

    backButtonLarge: {
      minHeight: 46,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 28,
      backgroundColor: colors.primary,
      borderRadius: 12,
    },

    backButtonText: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.primaryText,
    },
  });
}

// The screen can be opened from either the Home or Favourites stack.
function RecipeDetailsContent({
  route,
  navigation,
}: Props) {
  const { recipeId } = route.params;

  const { theme } = useAppTheme();

  const styles = useMemo(
    () => createStyles(theme),
    [theme]
  );

  // Retrieve the currently authenticated user's ID.
  const userId = useAppSelector((state) => state.auth.userId);

  // Check whether complete recipe information is saved locally.
  const savedRecipe = useAppSelector((state) =>
    selectFavouriteRecipeById(state, recipeId)
  );

  // Retrieve recipe information from the API only when it is not saved locally.
  const {
    currentData,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetRecipeDetailsQuery(recipeId, {
    skip: savedRecipe !== undefined,
  });

  // Prefer locally saved recipe information.
  // Fall back to TheMealDB when no saved recipe exists.
  const meal: MealDetails | undefined =
    savedRecipe ?? currentData?.meals?.[0];

  // Access Redux dispatch to update the favourites state.
  const dispatch = useAppDispatch();

  // Check whether the current recipe is saved by this user.
  const isFavourite = useAppSelector((state) =>
    selectIsFavourite(state, recipeId)
  );

  // Add or remove the current recipe from the user's favourites.
  const handleToggleFavourite = () => {
    if (!meal || userId === null) {
      return;
    }

    if (isFavourite) {
      // Remove the recipe from the current user's favourites.
      dispatch(
        removeFavourite({
          userId,
          recipeId,
        })
      );
    } else {
      // Save the complete recipe information for the current user.
      dispatch(
        addFavourite({
          userId,
          recipe: meal,
        })
      );
    }
  };

  // Track checked ingredients locally.
  const [checkedIngredients, setCheckedIngredients] =
    useState<Record<string, boolean>>({});

  // Track image loading errors.
  const [imageError, setImageError] = useState(false);

  // Extract ingredient and measurement pairs.
  const ingredients = meal
    ? getMealIngredients(meal)
    : [];

  // Extract optional recipe tags.
  const tags = meal?.strTags
    ? meal.strTags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

  // Convert cooking instructions into readable sections.
  const instructionSteps = meal?.strInstructions
    ? meal.strInstructions
        .split(/\r?\n+/)
        .map((step) => step.trim())
        .filter(Boolean)
    : [];

  // Toggle an ingredient checkbox.
  const handleIngredientToggle = (ingredient: string) => {
    setCheckedIngredients((previous) => ({
      ...previous,
      [ingredient]: !previous[ingredient],
    }));
  };

  // Share the recipe.
  const handleShare = async () => {
    if (!meal) {
      return;
    }

    try {
      const message = [
        meal.strMeal,
        meal.strSource || "",
        meal.strMealThumb || "",
      ]
        .filter(Boolean)
        .join("\n");

      await Share.share({
        message,
        title: meal.strMeal,
      });
    } catch {
      Alert.alert(
        "Unable to share",
        "Something went wrong while sharing this recipe."
      );
    }
  };

  // Open an external recipe link.
  const handleOpenLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        "Unable to open link",
        "This link could not be opened."
      );
    }
  };

  // Loading State
  if (isLoading || (isFetching && !meal)) {
    return (
      <SafeAreaView style={styles.stateScreen}>
        <StatusBar style={theme.statusBar} />

        <View style={styles.stateContainer}>
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
          />

          <Text style={styles.stateMessage}>
            Preparing something delicious...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // API Error State
  if (isError && !meal) {
    return (
      <SafeAreaView style={styles.stateScreen}>
        <StatusBar style={theme.statusBar} />

        <View style={styles.stateContainer}>
          <Feather
            name="wifi-off"
            size={42}
            color={theme.colors.textSecondary}
          />

          <Text style={styles.stateTitle}>
            Could not load recipe
          </Text>

          <Text style={styles.stateMessage}>
            Please check your internet connection and try again.
          </Text>

          <Pressable
            hitSlop={1}
            style={styles.retryButton}
            onPress={refetch}
            accessibilityRole="button"
            accessibilityLabel="Try loading the recipe again"
          >
            <Text style={styles.retryText}>
              Try Again
            </Text>
          </Pressable>

          <Pressable
            hitSlop={4}
            style={styles.backTextButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text style={styles.backText}>
              Go Back
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Recipe Not Found State
  if (!meal) {
    return (
      <SafeAreaView style={styles.stateScreen}>
        <StatusBar style={theme.statusBar} />

        <View style={styles.stateContainer}>
          <Feather
            name="search"
            size={42}
            color={theme.colors.textSecondary}
          />

          <Text style={styles.stateTitle}>
            Recipe not found
          </Text>

          <Text style={styles.stateMessage}>
            We couldn&apos;t find the requested recipe.
            It may no longer be available.
          </Text>

          <Pressable
            hitSlop={1}
            style={styles.backButtonLarge}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text style={styles.backButtonText}>
              Go Back
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top"]}
    >
      <StatusBar style={theme.statusBar} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Recipe Image */}
        <View style={styles.heroContainer}>
          {meal.strMealThumb && !imageError ? (
            <Image
              source={{ uri: meal.strMealThumb }}
              style={styles.heroImage}
              resizeMode="cover"
              onError={() => setImageError(true)}
              accessibilityLabel={meal.strMeal}
            />
          ) : (
            <View style={styles.heroFallback}>
              <Feather
                name="image"
                size={44}
                color={theme.colors.textSecondary}
              />

              <Text style={styles.fallbackText}>
                Recipe image unavailable
              </Text>
            </View>
          )}

          {/* Hero Header Actions */}
          <View style={styles.heroHeader}>
            {/* Back Button */}
            <Pressable
              hitSlop={2}
              style={styles.heroActionButton}
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Feather
                name="arrow-left"
                size={22}
                color={theme.colors.text}
              />
            </Pressable>

            {/* Favourite and Share Buttons */}
            <View style={styles.heroActions}>
              {/* Favourite Button */}
              <Pressable
                hitSlop={2}
                style={styles.heroActionButton}
                onPress={handleToggleFavourite}
                accessibilityRole="button"
                accessibilityLabel={
                  isFavourite
                    ? "Remove from favourites"
                    : "Add to favourites"
                }
                accessibilityState={{
                  selected: isFavourite,
                  disabled: userId === null,
                }}
                disabled={userId === null}
              >
                <FavouriteHeart
                  isFavourite={isFavourite}
                  size={22}
                />
              </Pressable>

              {/* Share Button */}
              <Pressable
                hitSlop={2}
                style={styles.heroActionButton}
                onPress={handleShare}
                accessibilityRole="button"
                accessibilityLabel="Share recipe"
              >
                <Feather
                  name="share-2"
                  size={20}
                  color={theme.colors.text}
                />
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {/* Recipe Overview */}
          <View style={styles.overviewSection}>
            <View style={styles.badgeContainer}>
              {!!meal.strArea && (
                <View style={[styles.badge, styles.areaBadge]}>
                  <Text style={styles.badgeText}>
                    {meal.strArea}
                  </Text>
                </View>
              )}

              {!!meal.strCategory && (
                <View style={[styles.badge, styles.categoryBadge]}>
                  <Text style={styles.badgeText}>
                    {meal.strCategory}
                  </Text>
                </View>
              )}

              {tags.map((tag, index) => (
                <View
                  key={`${tag}-${index}`}
                  style={[styles.badge, styles.tagBadge]}
                >
                  <Text style={styles.tagText}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={styles.recipeTitle}>
              {meal.strMeal}
            </Text>

            <Text style={styles.recipeDescription}>
              {meal.strCategory
                ? `${meal.strCategory} recipe`
                : "Discover this delicious recipe."}
              {meal.strArea
                ? ` from ${meal.strArea}.`
                : ""}
            </Text>
          </View>

          {/* Ingredients */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Ingredients
              </Text>

              <Text style={styles.sectionSubtitle}>
                {ingredients.length} items
              </Text>
            </View>

            {ingredients.length > 0 ? (
              <View style={styles.ingredientsCard}>
                {ingredients.map((item, index) => {
                  const isChecked =
                    !!checkedIngredients[item.ingredient];

                  return (
                    <Pressable
                      key={`${item.ingredient}-${index}`}
                      style={[
                        styles.ingredientRow,
                        index !== ingredients.length - 1 &&
                          styles.ingredientBorder,
                      ]}
                      onPress={() =>
                        handleIngredientToggle(item.ingredient)
                      }
                      accessibilityRole="checkbox"
                      accessibilityLabel={item.ingredient}
                      accessibilityState={{
                        checked: isChecked,
                      }}
                    >
                      <View style={styles.ingredientInfo}>
                        <Feather
                          name={
                            isChecked
                              ? "check-square"
                              : "square"
                          }
                          size={20}
                          color={
                            isChecked
                              ? theme.colors.success
                              : theme.colors.textSecondary
                          }
                        />

                        <Text
                          style={[
                            styles.ingredientName,
                            isChecked &&
                              styles.checkedIngredient,
                          ]}
                        >
                          {item.ingredient}
                        </Text>
                      </View>

                      {!!item.measurement && (
                        <Text style={styles.measurement}>
                          {item.measurement}
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View style={styles.infoCard}>
                <Text style={styles.infoText}>
                  Ingredient information is not available.
                </Text>
              </View>
            )}
          </View>

          {/* Cooking Instructions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Cooking Instructions
            </Text>

            {instructionSteps.length > 0 ? (
              <View style={styles.instructionsContainer}>
                {instructionSteps.map((step, index) => (
                  <View
                    key={`step-${index}`}
                    style={styles.instructionCard}
                  >
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>
                        {index + 1}
                      </Text>
                    </View>

                    <Text style={styles.instructionText}>
                      {step}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.infoCard}>
                <Text style={styles.infoText}>
                  Cooking instructions are not available.
                </Text>
              </View>
            )}
          </View>

          {/* Optional Recipe Links */}
          {(!!meal.strSource || !!meal.strYoutube) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                More About This Recipe
              </Text>

              {!!meal.strSource && (
                <Pressable
                  style={styles.linkButton}
                  onPress={() =>
                    handleOpenLink(meal.strSource!)
                  }
                  accessibilityRole="link"
                  accessibilityLabel="View original recipe"
                >
                  <Feather
                    name="external-link"
                    size={18}
                    color={theme.colors.text}
                  />

                  <Text style={styles.linkText}>
                    View Original Recipe
                  </Text>
                </Pressable>
              )}

              {!!meal.strYoutube && (
                <Pressable
                  style={styles.linkButton}
                  onPress={() =>
                    handleOpenLink(meal.strYoutube!)
                  }
                  accessibilityRole="link"
                  accessibilityLabel="Watch cooking video"
                >
                  <Feather
                    name="youtube"
                    size={18}
                    color={theme.colors.danger}
                  />

                  <Text style={styles.linkText}>
                    Watch Cooking Video
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Remount the details screen when a different recipe is selected.
export default function RecipeDetailsScreen(props: Props) {
  return (
    <RecipeDetailsContent
      key={props.route.params.recipeId}
      {...props}
    />
  );
}
