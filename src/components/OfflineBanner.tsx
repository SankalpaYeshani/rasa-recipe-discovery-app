
import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";
import { Feather } from "@expo/vector-icons";

import { useNetworkStatus } from "../hooks/useNetworkStatus";

const OFFLINE_COLORS = {
  background: "#2B1F1A",
  iconBackground: "#362721",
  title: "#FFF8EC",
  subtitle: "#C7B8AE",
  accent: "#F79A19",
};

function createStyles() {
  return StyleSheet.create({
    container: {
      alignSelf: "center",
      width: "92%",
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: OFFLINE_COLORS.background,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginTop: 8,
      marginBottom: 10,
      gap: 12,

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
      backgroundColor: OFFLINE_COLORS.iconBackground,
    },

    textContainer: {
      flex: 1,
      gap: 3,
    },

    title: {
      fontSize: 14,
      fontWeight: "700",
      color: OFFLINE_COLORS.title,
    },

    subtitle: {
      fontSize: 12,
      color: OFFLINE_COLORS.subtitle,
    },
  });
}

export default function OfflineBanner() {
  const { isOffline } = useNetworkStatus();

  const styles = useMemo(
    () => createStyles(),
    []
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
      <View style={styles.iconContainer}>
        <Feather
          name="wifi-off"
          size={20}
          color={OFFLINE_COLORS.accent}
        />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>
          You&apos;re offline
        </Text>

        <Text style={styles.subtitle}>
          Using saved recipes
        </Text>
      </View>

      <Feather
        name="alert-circle"
        size={20}
        color={OFFLINE_COLORS.accent}
      />
    </View>
  );
}
