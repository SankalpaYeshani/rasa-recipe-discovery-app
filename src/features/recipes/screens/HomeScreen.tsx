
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

import {
  useAppDispatch,
  useAppSelector,
} from "../../../store/hooks";

import { logout } from "../../auth/authSlice";
import { removeAuthSession } from "../../auth/authStorage";

type Props = NativeStackScreenProps<HomeStackParamList, "HomeMain">;

export default function HomeScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();

  // Get the authenticated user's first name from Redux.
  const firstName = useAppSelector(
    (state) => state.auth.firstName
  );

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      // Remove the saved authentication session securely.
      await removeAuthSession();

      // Clear the Redux authentication state.
      dispatch(logout());
    } catch {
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

      <Text style={styles.greeting}>
        Hello, {firstName || "there"}!
      </Text>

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
  greeting: {
    fontSize: 20,
    fontWeight: "600",
    color: "#34251F",
    marginBottom: 10,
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
