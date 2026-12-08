
import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { FavouritesStackParamList } from "../../../navigation/types";

type Props = NativeStackScreenProps<FavouritesStackParamList, "FavouritesList">;

export default function FavouritesScreen({ navigation }: Props) {
  const handleOpenRecipe = () => {
    navigation.navigate("RecipeDetails", {
      recipeId: "52772",
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Favourites</Text>

      <Text style={styles.description}>
        Your favourite recipes will appear here.
      </Text>

      <Pressable
        style={styles.button}
        onPress={handleOpenRecipe}
      >
        <Text style={styles.buttonText}>
          Test Recipe Details
        </Text>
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
  button: {
    backgroundColor: "#F79A19",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 24,
  },
  buttonText: {
    color: "#34251F",
    fontSize: 15,
    fontWeight: "bold",
  },
});
