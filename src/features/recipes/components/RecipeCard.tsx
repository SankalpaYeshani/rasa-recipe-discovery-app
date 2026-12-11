
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";

import type { MealPreview } from "../mealTypes";
import { useLazyGetRecipeDetailsQuery } from "../mealsApi";

import ForkKnifeIcon from "../../../components/ForkKnifeIcon";
import FavouriteHeart from "./FavouriteHeart";

import {
  useAppDispatch,
  useAppSelector,
} from "../../../store/hooks";

import {
  addFavourite,
  removeFavourite,
  selectIsFavourite,
} from "../../favourites/favouritesSlice";

import type { FavouriteRecipe } from "../../favourites/favouriteTypes";
import { useAppTheme } from "../../theme/useAppTheme";
import type { AppTheme } from "../../../theme/themes";

interface RecipeCardProps {
  recipe: MealPreview;
  category?: string;
  onPress: () => void;

  // Allows the Saved screen to show its removal confirmation dialog.
  onFavouritePress?: () => void;
}

function createStyles(theme: AppTheme) {
  const colors = theme.colors;

  return StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      elevation: theme.mode === "light" ? 2 : 0,
    },

    cardPressed: {
      opacity: 0.85,
    },

    // Recipe Image
    imageContainer: {
      width: "100%",
      aspectRatio: 4 / 3,
      backgroundColor: colors.surfaceSecondary,
      overflow: "hidden",
    },

    imagePressable: {
      width: "100%",
      height: "100%",
    },

    image: {
      width: "100%",
      height: "100%",
    },

    imageFallback: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 8,
      backgroundColor: colors.surfaceSecondary,
    },

    // Favourite Heart Button
    favouriteButton: {
      position: "absolute",
      top: 8,
      right: 8,
      width: 36,
      height: 36,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 18,
      backgroundColor:
        theme.mode === "light"
          ? "rgba(255,255,255,0.95)"
          : "rgba(43,31,26,0.95)",
      borderWidth: 1,
      borderColor: colors.border,
      elevation: 2,
    },

    // Recipe Information
    content: {
      flex: 1,
      padding: 12,
      gap: 4,
    },

    recipeName: {
      color: colors.text,
      fontSize: 15,
      fontWeight: "600",
      lineHeight: 21,
    },

    categoryText: {
      color: colors.textSecondary,
      fontSize: 13,
    },
  });
}

interface RecipeCardImageProps {
  recipe: MealPreview;
  styles: ReturnType<typeof createStyles>;
  iconColor: string;
  onPress: () => void;
}

// Display a recipe image with a fallback when loading fails.
function RecipeCardImage({
  recipe,
  styles,
  iconColor,
  onPress,
}: RecipeCardImageProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.imagePressable,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View recipe ${recipe.strMeal}`}
    >
      {recipe.strMealThumb && !imageError ? (
        <Image
          source={{ uri: recipe.strMealThumb }}
          style={styles.image}
          resizeMode="cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <View style={styles.imageFallback}>
          <ForkKnifeIcon
            size={24}
            color={iconColor}
          />
        </View>
      )}
    </Pressable>
  );
}

export default function RecipeCard({
  recipe,
  category,
  onPress,
  onFavouritePress,
}: RecipeCardProps) {
  const { theme } = useAppTheme();

  const styles = useMemo(
    () => createStyles(theme),
    [theme]
  );

  // Store the user ID associated with an active save request.
  const [pendingUserId, setPendingUserId] =
    useState<number | null>(null);

  // Retrieve the authenticated user's ID.
  const userId = useAppSelector((state) => state.auth.userId);

  // Access Redux dispatch.
  const dispatch = useAppDispatch();

  // Check whether the recipe is saved by the current user.
  const isFavourite = useAppSelector((state) =>
    selectIsFavourite(state, recipe.idMeal)
  );

  // Fetch complete recipe details only when the user requests a favourite.
  const [getRecipeDetails, { isFetching }] =
    useLazyGetRecipeDetailsQuery();

  // Handle favourite button presses.
  const handleFavouritePress = async () => {
    // Do not allow favourite actions without an authenticated user.
    if (userId === null) {
      return;
    }

    // Use the custom handler for Saved screen confirmation.
    if (onFavouritePress) {
      onFavouritePress();
      return;
    }

    // Prevent another request while recipe details are loading.
    if (pendingUserId !== null || isFetching) {
      return;
    }

    if (isFavourite) {
      // Remove the recipe from the current user's favourites.
      dispatch(
        removeFavourite({
          userId,
          recipeId: recipe.idMeal,
        })
      );

      return;
    }

    // A saved recipe already contains complete information.
    if ("strInstructions" in recipe) {
      dispatch(
        addFavourite({
          userId,
          recipe: recipe as FavouriteRecipe,
        })
      );

      return;
    }

    // Retrieve complete details before saving a preview recipe.
    setPendingUserId(userId);

    try {
      const response = await getRecipeDetails(
        recipe.idMeal
      ).unwrap();

      const completeRecipe = response.meals?.[0];

      // Ensure complete recipe information is available.
      if (!completeRecipe) {
        throw new Error("Recipe details are unavailable.");
      }

      // Save the complete recipe for the user who initiated the request.
      dispatch(
        addFavourite({
          userId,
          recipe: completeRecipe,
        })
      );
    } catch {
      Alert.alert(
        "Unable to save recipe",
        "Please check your internet connection and try again."
      );
    } finally {
      // Clear the pending state after the request finishes.
      setPendingUserId(null);
    }
  };

  // Choose the category or area label.
  const recipeCategory =
    "strCategory" in recipe &&
      typeof recipe.strCategory === "string"
      ? recipe.strCategory
      : undefined;

  const categoryLabel: string | undefined =
    category || recipe.strArea || recipeCategory;

  // Check whether the favourite button should be disabled.
  const isFavouriteButtonDisabled =
    userId === null ||
    pendingUserId !== null ||
    isFetching;

  return (
    <View style={styles.card}>
      {/* Recipe Image */}
      <View style={styles.imageContainer}>
        <RecipeCardImage
          key={recipe.idMeal}
          recipe={recipe}
          styles={styles}
          iconColor={theme.colors.textSecondary}
          onPress={onPress}
        />

        {/* Favourite Heart Button */}
        <Pressable
          hitSlop={6}
          style={styles.favouriteButton}
          onPress={handleFavouritePress}
          disabled={isFavouriteButtonDisabled}
          accessibilityRole="button"
          accessibilityLabel={
            isFavourite
              ? `Remove ${recipe.strMeal} from favourites`
              : `Add ${recipe.strMeal} to favourites`
          }
          accessibilityState={{
            selected: isFavourite,
            disabled: isFavouriteButtonDisabled,
          }}
        >
          {pendingUserId !== null || isFetching ? (
            <ActivityIndicator
              size="small"
              color={theme.colors.accent}
            />
          ) : (
            <FavouriteHeart
              isFavourite={isFavourite}
              size={19}
            />
          )}
        </Pressable>
      </View>

      {/* Recipe Information */}
      <Pressable
        style={({ pressed }) => [
          styles.content,
          pressed && styles.cardPressed,
        ]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`View recipe ${recipe.strMeal}`}
      >
        <Text style={styles.recipeName} numberOfLines={2}>
          {recipe.strMeal}
        </Text>

        {!!categoryLabel && (
          <Text style={styles.categoryText} numberOfLines={1}>
            {categoryLabel}
          </Text>
        )}
      </Pressable>
    </View>
  );
}
