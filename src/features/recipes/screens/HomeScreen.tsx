
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
} from "react-native";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../../../navigation/types";

import { useAppDispatch } from "../../../store/hooks";
import { logout } from "../../auth/authSlice";
import { removeToken } from "../../auth/authStorage";

type Props = NativeStackScreenProps<HomeStackParamList, "HomeMain">;

export default function HomeScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await removeToken();
      dispatch(logout());
    } catch (error) {
      Alert.alert(
        "Logout failed",
        "Unable to remove your saved session. Please try again."
      );
      setIsLoggingOut(false);
    }
  };

  const handleOpenRecipe = () => {
    navigation.navigate("RecipeDetails", {
      recipeId: "52772",
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rasa</Text>

      <Text style={styles.description}>
        Your recipe discovery journey starts here!
      </Text>

      <Pressable
        style={styles.recipeButton}
        onPress={handleOpenRecipe}
      >
        <Text style={styles.recipeButtonText}>
          Test Recipe Details
        </Text>
      </Pressable>

      <Pressable
        style={[
          styles.logoutButton,
          isLoggingOut && styles.logoutButtonDisabled,
        ]}
        onPress={handleLogout}
        disabled={isLoggingOut}
      >
        <Text style={styles.logoutButtonText}>
          {isLoggingOut ? "Logging Out..." : "Logout"}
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
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#EF493D",
  },
  description: {
    color: "#34251F",
    fontSize: 14,
    textAlign: "center",
  },
  recipeButton: {
    backgroundColor: "#F79A19",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 30,
  },
  recipeButtonText: {
    color: "#34251F",
    fontSize: 15,
    fontWeight: "bold",
  },
  logoutButton: {
    backgroundColor: "#EF493D",
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: 12,
    marginTop: 18,
  },
  logoutButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
  logoutButtonDisabled: {
    opacity: 0.7,
  },
});
