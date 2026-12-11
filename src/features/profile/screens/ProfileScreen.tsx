
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Modal,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";

import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { getCurrentUser } from "../../auth/authApi";
import { logout } from "../../auth/authSlice";
import { removeAuthSession } from "../../auth/authStorage";
import type { AuthUser } from "../../auth/authTypes";

import { useAppTheme } from "../../theme/useAppTheme";
import {
  setThemeMode,
  type ThemeMode,
} from "../../theme/themeSlice";
import type { AppTheme } from "../../../theme/themes";

type InfoModalType = "account" | "application" | null;

interface DetailRowProps {
  label: string;
  value: string;
  styles: ProfileStyles;
}

function createStyles(theme: AppTheme) {
  const colors = theme.colors;

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 32,
      gap: 24,
    },

    // Header
    headerTitle: {
      fontSize: 26,
      lineHeight: 32,
      fontWeight: "800",
      color: colors.text,
    },

    // User Identity
    identityCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
      padding: 20,
      backgroundColor: colors.surfaceWarm,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      elevation: theme.mode === "light" ? 2 : 0,
    },
    avatarContainer: {
      width: 64,
      height: 64,
      borderRadius: 32,
      borderWidth: 2,
      borderColor: colors.primary,
      backgroundColor: colors.surfaceSecondary,
      overflow: "hidden",
      justifyContent: "center",
      alignItems: "center",
    },
    avatarImage: {
      width: "100%",
      height: "100%",
      borderRadius: 32,
    },
    identityDetails: {
      flex: 1,
      gap: 3,
    },
    userName: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: "700",
      color: colors.text,
    },
    username: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.danger,
    },
    email: {
      fontSize: 13,
      color: colors.textSecondary,
    },

    // Loading and error
    loadingContainer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 10,
    },
    helperText: {
      fontSize: 13,
      color: colors.textSecondary,
    },
    errorContainer: {
      backgroundColor: colors.tint,
      borderRadius: 12,
      padding: 14,
      alignItems: "center",
      gap: 10,
    },
    errorText: {
      color: colors.danger,
      textAlign: "center",
      fontSize: 13,
    },
    retryButton: {
      paddingVertical: 8,
      paddingHorizontal: 20,
      borderRadius: 8,
      backgroundColor: colors.primary,
    },
    retryText: {
      fontWeight: "700",
      color: colors.primaryText,
    },

    // Sections
    section: {
      gap: 12,
    },
    sectionTitle: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: "700",
      color: colors.text,
    },

    // Appearance
    appearanceCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      padding: 16,
      gap: 14,
      elevation: theme.mode === "light" ? 2 : 0,
    },
    appearanceHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    appearanceLabel: {
      fontSize: 15,
      fontWeight: "500",
      color: colors.text,
    },
    themeSelector: {
      flexDirection: "row",
      alignItems: "center",
      padding: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceSecondary,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 4,
    },
    themeOption: {
      flex: 1,
      minHeight: 42,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingHorizontal: 8,
      borderRadius: 999,
    },
    themeOptionText: {
      fontSize: 12,
      fontWeight: "600",
    },

    // Settings
    settingsCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      overflow: "hidden",
      elevation: theme.mode === "light" ? 2 : 0,
    },
    settingsRow: {
      minHeight: 56,
      paddingHorizontal: 16,
      paddingVertical: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    settingsRowLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    settingsText: {
      fontSize: 15,
      color: colors.text,
    },
    separator: {
      height: 1,
      backgroundColor: colors.border,
      marginLeft: 48,
    },

    // Logout
    logoutSection: {
      paddingTop: 4,
    },
    logoutButton: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.danger,
    },
    logoutText: {
      color: colors.danger,
      fontSize: 14,
      fontWeight: "600",
    },

    // Modals
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.modalOverlay,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
    },
    modalCard: {
      width: "100%",
      maxWidth: 340,
      padding: 24,
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 18,
      elevation: 5,
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    modalCloseButton: {
      width: 48,
      height: 48,
      alignItems: "center",
      justifyContent: "center",
    },
    modalTitle: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: "700",
      color: colors.text,
    },
    detailsContainer: {
      gap: 14,
    },
    detailRow: {
      gap: 4,
    },
    detailLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    detailValue: {
      fontSize: 14,
      color: colors.text,
    },
    applicationName: {
      fontSize: 26,
      fontWeight: "800",
      color: colors.accent,
    },
    applicationDescription: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.textSecondary,
    },
    closeButton: {
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
      borderRadius: 10,
    },
    closeButtonText: {
      color: colors.primaryText,
      fontWeight: "700",
      fontSize: 14,
    },
    logoutDescription: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.textSecondary,
    },
    modalActions: {
      flexDirection: "row",
      gap: 12,
    },
    cancelButton: {
      flex: 1,
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
    },
    cancelButtonText: {
      color: colors.text,
      fontWeight: "600",
      fontSize: 14,
    },
    confirmLogoutButton: {
      flex: 1,
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.danger,
      borderRadius: 10,
    },
    confirmLogoutText: {
      color: theme.mode === "dark" ? "#1E1512" : "#FFFFFF",
      fontWeight: "700",
      fontSize: 14,
    },
    disabledButton: {
      opacity: 0.6,
    },
  });
}

type ProfileStyles = ReturnType<typeof createStyles>;

function DetailRow({ label, value, styles }: DetailRowProps) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const dispatch = useAppDispatch();

  const { theme, mode } = useAppTheme();

  const styles = useMemo(
    () => createStyles(theme),
    [theme]
  );

  const { token, firstName } = useAppSelector(
    (state) => state.auth
  );

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(
    null
  );
  const [retryCount, setRetryCount] = useState(0);

  const [imageFailed, setImageFailed] = useState(false);

  const [activeInfoModal, setActiveInfoModal] =
    useState<InfoModalType>(null);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Retrieve authenticated user information.
  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      if (!token) {
        setUser(null);
        setProfileError("Unable to retrieve account information.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setProfileError(null);

      try {
        const response = await getCurrentUser(token);

        if (isActive) {
          setUser(response);
          setImageFailed(false);
        }
      } catch (error) {
        if (isActive) {
          setProfileError(
            error instanceof Error
              ? error.message
              : "Unable to load your account information."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [token, retryCount]);

  // Display available user information.
  const displayName =
    [
      user?.firstName?.trim() || firstName?.trim(),
      user?.lastName?.trim(),
    ]
      .filter(Boolean)
      .join(" ") || "Rasa User";

  // Retry profile request.
  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  // Update the selected theme.
  const handleThemeChange = (selectedMode: ThemeMode) => {
    dispatch(setThemeMode(selectedMode));
  };

  // Securely log out the authenticated user.
  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await removeAuthSession();
      dispatch(logout());
      setShowLogoutModal(false);
    } catch {
      Alert.alert(
        "Logout failed",
        "Unable to remove your saved session. Please try again."
      );

      setIsLoggingOut(false);
    }
  };

  // Display a settings row.
  const renderSettingsRow = (
    icon: keyof typeof Feather.glyphMap,
    title: string,
    onPress: () => void
  ) => (
    <Pressable
      style={styles.settingsRow}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={`Opens ${title.toLowerCase()}`}
    >
      <View style={styles.settingsRowLeft}>
        <Feather
          name={icon}
          size={20}
          color={theme.colors.text}
        />

        <Text style={styles.settingsText}>{title}</Text>
      </View>

      <Feather
        name="chevron-right"
        size={20}
        color={theme.colors.textSecondary}
      />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style={theme.statusBar} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.headerTitle}>My Profile</Text>

        {/* User Identity Card */}
        <View style={styles.identityCard}>
          <View style={styles.avatarContainer}>
            {user?.image && !imageFailed ? (
              <Image
                source={{ uri: user.image }}
                style={styles.avatarImage}
                resizeMode="cover"
                onError={() => setImageFailed(true)}
                accessibilityLabel="Profile picture"
              />
            ) : (
              <Feather
                name="user"
                size={34}
                color={theme.colors.textSecondary}
              />
            )}
          </View>

          <View style={styles.identityDetails}>
            <Text style={styles.userName} numberOfLines={1}>
              {displayName}
            </Text>

            <Text style={styles.username} numberOfLines={1}>
              {user?.username
                ? `@${user.username}`
                : isLoading
                  ? "Loading username..."
                  : "Username unavailable"}
            </Text>

            <Text style={styles.email} numberOfLines={1}>
              {user?.email ||
                (isLoading
                  ? "Loading email..."
                  : "Email unavailable")}
            </Text>
          </View>
        </View>

        {/* Profile Loading and Error States */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator
              color={theme.colors.primary}
              accessibilityLabel="Loading account information"
            />

            <Text style={styles.helperText}>
              Loading account information...
            </Text>
          </View>
        )}

        {profileError && !isLoading && (
          <View style={styles.errorContainer}>
            <Text
              style={styles.errorText}
              accessibilityRole="alert"
            >
              Unable to retrieve the latest account information.
            </Text>

            <Pressable
              hitSlop={9}
              onPress={handleRetry}
              style={styles.retryButton}
              accessibilityRole="button"
              accessibilityLabel="Retry loading account information"
            >
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        )}

        {/* Appearance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>

          <View style={styles.appearanceCard}>
            <View style={styles.appearanceHeader}>
              <Feather
                name="sun"
                size={20}
                color={theme.colors.text}
              />

              <Text style={styles.appearanceLabel}>Theme</Text>
            </View>

            <View style={styles.themeSelector}>
              <Pressable
                hitSlop={{ top: 3, bottom: 3 }}
                style={[
                  styles.themeOption,
                  mode === "light" && {
                    backgroundColor: theme.colors.primary,
                  },
                ]}
                onPress={() => handleThemeChange("light")}
                accessibilityRole="button"
                accessibilityLabel="Light Mode"
                accessibilityHint="Switches the application to Light Mode"
                accessibilityState={{
                  selected: mode === "light",
                }}
              >
                <Feather
                  name="sun"
                  size={16}
                  color={
                    mode === "light"
                      ? theme.colors.primaryText
                      : theme.colors.textSecondary
                  }
                />

                <Text
                  style={[
                    styles.themeOptionText,
                    {
                      color:
                        mode === "light"
                          ? theme.colors.primaryText
                          : theme.colors.textSecondary,
                    },
                  ]}
                >
                  Light Mode
                </Text>
              </Pressable>

              <Pressable
                hitSlop={{ top: 3, bottom: 3 }}
                style={[
                  styles.themeOption,
                  mode === "dark" && {
                    backgroundColor: theme.colors.primary,
                  },
                ]}
                onPress={() => handleThemeChange("dark")}
                accessibilityRole="button"
                accessibilityLabel="Dark Mode"
                accessibilityHint="Switches the application to Dark Mode"
                accessibilityState={{
                  selected: mode === "dark",
                }}
              >
                <Feather
                  name="moon"
                  size={16}
                  color={
                    mode === "dark"
                      ? theme.colors.primaryText
                      : theme.colors.textSecondary
                  }
                />

                <Text
                  style={[
                    styles.themeOptionText,
                    {
                      color:
                        mode === "dark"
                          ? theme.colors.primaryText
                          : theme.colors.textSecondary,
                    },
                  ]}
                >
                  Dark Mode
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>

          <View style={styles.settingsCard}>
            {renderSettingsRow(
              "user",
              "Account Information",
              () => setActiveInfoModal("account")
            )}

            <View style={styles.separator} />

            {renderSettingsRow(
              "info",
              "Application Information",
              () => setActiveInfoModal("application")
            )}
          </View>
        </View>

        {/* Logout */}
        <View style={styles.logoutSection}>
          <Pressable
            style={styles.logoutButton}
            onPress={() => setShowLogoutModal(true)}
            accessibilityRole="button"
            accessibilityLabel="Log out"
            accessibilityHint="Opens the logout confirmation dialog"
          >
            <Feather
              name="log-out"
              size={20}
              color={theme.colors.danger}
            />

            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Account and Application Information Modal */}
      <Modal
        visible={activeInfoModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveInfoModal(null)}
      >
        <View
          style={styles.modalOverlay}
          accessibilityViewIsModal
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text
                style={styles.modalTitle}
                accessibilityRole="header"
              >
                {activeInfoModal === "account"
                  ? "Account Information"
                  : "Application Information"}
              </Text>

              <Pressable
                style={styles.modalCloseButton}
                onPress={() => setActiveInfoModal(null)}
                accessibilityRole="button"
                accessibilityLabel="Close dialog"
              >
                <Feather
                  name="x"
                  size={22}
                  color={theme.colors.textSecondary}
                />
              </Pressable>
            </View>

            {activeInfoModal === "account" ? (
              <View style={styles.detailsContainer}>
                <DetailRow
                  label="Full Name"
                  value={displayName}
                  styles={styles}
                />

                <DetailRow
                  label="Username"
                  value={user?.username || "Unavailable"}
                  styles={styles}
                />

                <DetailRow
                  label="Email Address"
                  value={user?.email || "Unavailable"}
                  styles={styles}
                />

                <DetailRow
                  label="User ID"
                  value={user ? String(user.id) : "Unavailable"}
                  styles={styles}
                />
              </View>
            ) : (
              <View style={styles.detailsContainer}>
                <Text style={styles.applicationName}>Rasa.</Text>

                <Text style={styles.applicationDescription}>
                  Your recipe discovery companion. Discover recipes,
                  save your favourites and enjoy cooking.
                </Text>

                <DetailRow
                  label="Application"
                  value="Rasa Recipe Discovery"
                  styles={styles}
                />

                <DetailRow
                  label="Version"
                  value="1.0.0"
                  styles={styles}
                />

                <DetailRow
                  label="Recipe Data"
                  value="TheMealDB"
                  styles={styles}
                />
              </View>
            )}

            <Pressable
              hitSlop={2}
              style={styles.closeButton}
              onPress={() => setActiveInfoModal(null)}
              accessibilityRole="button"
              accessibilityLabel="Close information dialog"
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isLoggingOut) {
            setShowLogoutModal(false);
          }
        }}
      >
        <View
          style={styles.modalOverlay}
          accessibilityViewIsModal
        >
          <View style={styles.modalCard}>
            <Text
              style={styles.modalTitle}
              accessibilityRole="header"
            >
              Log out of Rasa?
            </Text>

            <Text style={styles.logoutDescription}>
              Are you sure you want to log out of your account?
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                hitSlop={2}
                style={styles.cancelButton}
                onPress={() => setShowLogoutModal(false)}
                disabled={isLoggingOut}
                accessibilityRole="button"
                accessibilityLabel="Cancel logout"
                accessibilityState={{
                  disabled: isLoggingOut,
                }}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                hitSlop={2}
                style={[
                  styles.confirmLogoutButton,
                  isLoggingOut && styles.disabledButton,
                ]}
                onPress={handleLogout}
                disabled={isLoggingOut}
                accessibilityRole="button"
                accessibilityLabel={
                  isLoggingOut ? "Logging out" : "Confirm logout"
                }
                accessibilityState={{
                  disabled: isLoggingOut,
                  busy: isLoggingOut,
                }}
              >
                <Text style={styles.confirmLogoutText}>
                  {isLoggingOut ? "Logging Out..." : "Log Out"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
