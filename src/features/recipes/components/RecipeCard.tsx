
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";

import type { MealPreview } from "../mealTypes";
import { useGetRecipeDetailsQuery } from "../mealsApi";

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

interface RecipeCardProps {
  recipe: MealPreview;
  category?: string;
  onPress: () => void;

  // Allows the Saved screen to show its removal confirmation dialog.
  onFavouritePress?: () => void;
}

export default function RecipeCard({
  recipe,
  category,
  onPress,
  onFavouritePress,
}: RecipeCardProps) {
  // Local image and loading states.
  const [imageError, setImageError] = useState(false);
  const [shouldFetchDetails, setShouldFetchDetails] = useState(false);

  // Redux dispatch and favourite status.
  const dispatch = useAppDispatch();

  const isFavourite = useAppSelector((state) =>
    selectIsFavourite(state, recipe.idMeal)
  );

  // Fetch complete recipe information only when a preview recipe
  // needs to be added to favourites.
  const {
    currentData,
    isFetching,
    isError,
  } = useGetRecipeDetailsQuery(recipe.idMeal, {
    skip: !shouldFetchDetails,
  });

  // Complete recipe information returned by TheMealDB.
  const completeRecipe = currentData?.meals?.[0];

  // Add the complete recipe to Redux after it has been fetched.
  useEffect(() => {
    if (!shouldFetchDetails || !completeRecipe) {
      return;
    }

    dispatch(addFavourite(completeRecipe));
    setShouldFetchDetails(false);
  }, [completeRecipe, dispatch, shouldFetchDetails]);

  // Show an error if the complete recipe could not be retrieved.
  useEffect(() => {
    if (shouldFetchDetails && isError) {
      setShouldFetchDetails(false);

      Alert.alert(
        "Unable to save recipe",
        "Please check your internet connection and try again."
      );
    }
  }, [shouldFetchDetails, isError]);

  // Handle favourite button presses.
  const handleFavouritePress = () => {
    // Prevent another request while recipe details are loading.
    if (isFetching) {
      return;
    }

    // Use a custom handler when one is provided.
    // The Saved screen uses this for its removal confirmation.
    if (onFavouritePress) {
      onFavouritePress();
      return;
    }

    if (isFavourite) {
      // Remove an already-saved recipe.
      dispatch(removeFavourite(recipe.idMeal));
      return;
    }

    // A saved recipe already contains complete information.
    if ("strInstructions" in recipe) {
      dispatch(addFavourite(recipe as FavouriteRecipe));
      return;
    }

    // A preview recipe needs its full details before saving.
    setShouldFetchDetails(true);
  };

  // Reset image error state when the displayed recipe changes.
  useEffect(() => {
    setImageError(false);
  }, [recipe.idMeal]);

  // Choose the category or area label.
  const recipeCategory =
    "strCategory" in recipe &&
      typeof recipe.strCategory === "string"
      ? recipe.strCategory
      : undefined;

  const categoryLabel: string | undefined =
    category || recipe.strArea || recipeCategory;

  return (
    <View style={styles.card}>
      {/* Recipe Image */}
      <View style={styles.imageContainer}>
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
              <Text style={styles.fallbackText}>
                Image unavailable
              </Text>
            </View>
          )}
        </Pressable>

        {/* Favourite Heart Button */}
        <Pressable
          style={styles.favouriteButton}
          onPress={handleFavouritePress}
          disabled={isFetching}
          accessibilityRole="button"
          accessibilityLabel={
            isFavourite
              ? `Remove ${recipe.strMeal} from favourites`
              : `Add ${recipe.strMeal} to favourites`
          }
          accessibilityState={{
            selected: isFavourite,
            disabled: isFetching,
          }}
        >
          {isFetching ? (
            <ActivityIndicator
              size="small"
              color="#EF493D"
            />
          ) : (
            <Feather
              name="heart"
              size={19}
              color={isFavourite ? "#EF493D" : "#34251F"}
              fill={isFavourite ? "#EF493D" : "transparent"}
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

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9DED1",
    overflow: "hidden",
    elevation: 2,
  },

  cardPressed: {
    opacity: 0.85,
  },

  // Recipe Image
  imageContainer: {
    width: "100%",
    aspectRatio: 4 / 3,
    backgroundColor: "#F1F5DB",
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
  },

  fallbackText: {
    color: "#746B63",
    fontSize: 12,
    textAlign: "center",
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
    backgroundColor: "rgba(255,255,255,0.95)",
    elevation: 2,
  },

  // Recipe Information
  content: {
    flex: 1,
    padding: 12,
    gap: 4,
  },

  recipeName: {
    color: "#34251F",
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 21,
  },

  categoryText: {
    color: "#746B63",
    fontSize: 13,
  },
});
