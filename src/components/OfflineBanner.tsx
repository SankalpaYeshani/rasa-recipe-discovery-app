
import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";
import { Feather } from "@expo/vector-icons";

import { useNetworkStatus } from "../hooks/useNetworkStatus";
import { useAppTheme } from "../features/theme/useAppTheme";
import type { AppTheme } from "../theme/themes";

function createStyles(theme: AppTheme) {
  const isDark = theme.mode === "dark";

  return StyleSheet.create({
    container: {
      alignSelf: "center",
      width: "92%",
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? theme.colors.surface : "#34251F",
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginTop: 8,
      marginBottom: 10,
      gap: 12,

      // Add a subtle shadow to create the floating card appearance.
      elevation: 5,
      shadowColor: "#000000",
      shadowOffset: {
        width: 0,
        height: 3,
      },
      shadowOpacity: 0.16,
      shadowRadius: 8,
    },

    iconContainer: {
      width: 38,
      height: 38,
      borderRadius: 19,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: isDark
        ? theme.colors.surfaceSecondary
        : "#4A382F",
    },

    textContainer: {
      flex: 1,
      gap: 3,
    },

    title: {
      fontSize: 14,
      fontWeight: "700",
      color: theme.colors.text,
    },

    subtitle: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
  });
}

export default function OfflineBanner() {
  const { isOffline } = useNetworkStatus();
  const { theme } = useAppTheme();

  const styles = useMemo(
    () => createStyles(theme),
    [theme]
  );

  // Hide the notification when internet connectivity is available.
  if (!isOffline) {
    return null;
  }

  return (
    <View
      style={styles.container}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityLabel="You're offline. Using saved recipes."
    >
      {/* Offline Wi-Fi Icon */}
      <View style={styles.iconContainer}>
        <Feather
          name="wifi-off"
          size={20}
          color={theme.colors.warning}
        />
      </View>

      {/* Offline Notification Information */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>
          You&apos;re offline
        </Text>

        <Text style={styles.subtitle}>
          Using saved recipes
        </Text>
      </View>

      {/* Offline Status Indicator */}
      <Feather
        name="alert-circle"
        size={20}
        color={theme.colors.warning}
      />
    </View>
  );
}
