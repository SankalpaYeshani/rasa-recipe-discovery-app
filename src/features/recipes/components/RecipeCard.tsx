
import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
} from "react-native";

import type { MealPreview } from "../mealTypes";

interface RecipeCardProps {
  recipe: MealPreview;
  category?: string;
  onPress: () => void;
}

export default function RecipeCard({
  recipe,
  category,
  onPress,
}: RecipeCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View recipe ${recipe.strMeal}`}
    >
      {/* Recipe Image */}
      <View style={styles.imageContainer}>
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
      </View>

      {/* Recipe Information */}
      <View style={styles.content}>
        <Text style={styles.recipeName} numberOfLines={2}>
          {recipe.strMeal}
        </Text>

        {(category || recipe.strArea) && (
          <Text style={styles.categoryText} numberOfLines={1}>
            {category || recipe.strArea}
          </Text>
        )}
      </View>
    </Pressable>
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
  imageContainer: {
    width: "100%",
    aspectRatio: 4 / 3,
    backgroundColor: "#F1F5DB",
    overflow: "hidden",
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
