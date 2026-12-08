
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type {
  HomeStackParamList,
  FavouritesStackParamList,
} from "../../../navigation/types";

type Props =
  | NativeStackScreenProps<HomeStackParamList, "RecipeDetails">
  | NativeStackScreenProps<FavouritesStackParamList, "RecipeDetails">;

export default function RecipeDetailsScreen({
  route,
  navigation,
}: Props) {
  const { recipeId } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recipe Details</Text>

      <Text style={styles.description}>
        Recipe details will appear here.
      </Text>

      <Text style={styles.recipeId}>
        Recipe ID: {recipeId}
      </Text>

      <Pressable
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Go Back</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF8EC",
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#EF493D",
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: "#746B63",
    textAlign: "center",
  },
  recipeId: {
    fontSize: 14,
    color: "#34251F",
    marginTop: 16,
  },
  backButton: {
    backgroundColor: "#F79A19",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginTop: 28,
  },
  backButtonText: {
    color: "#34251F",
    fontSize: 15,
    fontWeight: "bold",
  },
});
