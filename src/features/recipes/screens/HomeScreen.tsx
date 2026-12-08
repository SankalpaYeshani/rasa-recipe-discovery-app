
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
} from "react-native";

import { useAppDispatch } from "../../../store/hooks";
import { logout } from "../../auth/authSlice";
import { removeToken } from "../../auth/authStorage";

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      // Remove the saved token from SecureStore.
      await removeToken();

      // Clear the Redux authentication state.
      dispatch(logout());
    } catch (error) {
      Alert.alert(
        "Logout failed",
        "Unable to remove your saved session. Please try again."
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rasa</Text>

      <Text style={styles.description}>
        Your recipe discovery journey starts here!
      </Text>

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
  logoutButton: {
    backgroundColor: "#F79A19",
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: 12,
    marginTop: 30,
  },
  logoutButtonText: {
    color: "#34251F",
    fontSize: 15,
    fontWeight: "bold",
  },
  logoutButtonDisabled: {
    opacity: 0.7,
  },
});
