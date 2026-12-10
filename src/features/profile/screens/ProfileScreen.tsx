
import React, { useEffect, useState } from "react";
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

type InfoModalType = "account" | "application" | null;

interface DetailRowProps {
  label: string;
  value: string;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const dispatch = useAppDispatch();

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
    >
      <View style={styles.settingsRowLeft}>
        <Feather
          name={icon}
          size={20}
          color="#34251F"
        />

        <Text style={styles.settingsText}>{title}</Text>
      </View>

      <Feather
        name="chevron-right"
        size={20}
        color="#746B63"
      />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />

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
                color="#746B63"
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
            <ActivityIndicator color="#F79A19" />

            <Text style={styles.helperText}>
              Loading account information...
            </Text>
          </View>
        )}

        {profileError && !isLoading && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              Unable to retrieve the latest account information.
            </Text>

            <Pressable
              onPress={handleRetry}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        )}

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
          >
            <Feather
              name="log-out"
              size={20}
              color="#CF0F0F"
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
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeInfoModal === "account"
                  ? "Account Information"
                  : "Application Information"}
              </Text>

              <Pressable
                onPress={() => setActiveInfoModal(null)}
                accessibilityLabel="Close dialog"
              >
                <Feather
                  name="x"
                  size={22}
                  color="#746B63"
                />
              </Pressable>
            </View>

            {activeInfoModal === "account" ? (
              <View style={styles.detailsContainer}>
                <DetailRow
                  label="Full Name"
                  value={displayName}
                />

                <DetailRow
                  label="Username"
                  value={user?.username || "Unavailable"}
                />

                <DetailRow
                  label="Email Address"
                  value={user?.email || "Unavailable"}
                />

                <DetailRow
                  label="User ID"
                  value={user ? String(user.id) : "Unavailable"}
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
                />

                <DetailRow
                  label="Version"
                  value="1.0.0"
                />

                <DetailRow
                  label="Recipe Data"
                  value="TheMealDB"
                />
              </View>
            )}

            <Pressable
              style={styles.closeButton}
              onPress={() => setActiveInfoModal(null)}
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
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Log out of Rasa?
            </Text>

            <Text style={styles.logoutDescription}>
              Are you sure you want to log out of your account?
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setShowLogoutModal(false)}
                disabled={isLoggingOut}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.confirmLogoutButton,
                  isLoggingOut && styles.disabledButton,
                ]}
                onPress={handleLogout}
                disabled={isLoggingOut}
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF8EC",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFF8EC",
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
    color: "#34251F",
  },

  // User Identity
  identityCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9DED1",
    elevation: 2,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: "#F79A19",
    backgroundColor: "#F1F5DB",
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
    color: "#34251F",
  },
  username: {
    fontSize: 14,
    fontWeight: "600",
    color: "#CF0F0F",
  },
  email: {
    fontSize: 13,
    color: "#746B63",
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
    color: "#746B63",
  },
  errorContainer: {
    backgroundColor: "#FFEDEA",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    gap: 10,
  },
  errorText: {
    color: "#CF0F0F",
    textAlign: "center",
    fontSize: 13,
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: "#F79A19",
  },
  retryText: {
    fontWeight: "700",
    color: "#34251F",
  },

  // Settings
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    color: "#34251F",
  },
  settingsCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9DED1",
    borderRadius: 20,
    overflow: "hidden",
    elevation: 2,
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
    color: "#34251F",
  },
  separator: {
    height: 1,
    backgroundColor: "#E9DED1",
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
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CF0F0F",
  },
  logoutText: {
    color: "#CF0F0F",
    fontSize: 14,
    fontWeight: "600",
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(52, 37, 31, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    width: "100%",
    maxWidth: 340,
    padding: 24,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9DED1",
    gap: 18,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    color: "#34251F",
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
    color: "#746B63",
  },
  detailValue: {
    fontSize: 14,
    color: "#34251F",
  },
  applicationName: {
    fontSize: 26,
    fontWeight: "800",
    color: "#EF493D",
  },
  applicationDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: "#746B63",
  },
  closeButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F79A19",
    borderRadius: 10,
  },
  closeButtonText: {
    color: "#34251F",
    fontWeight: "700",
    fontSize: 14,
  },
  logoutDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: "#746B63",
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
    borderWidth: 1,
    borderColor: "#E9DED1",
    borderRadius: 10,
  },
  cancelButtonText: {
    color: "#34251F",
    fontWeight: "600",
    fontSize: 14,
  },
  confirmLogoutButton: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#CF0F0F",
    borderRadius: 10,
  },
  confirmLogoutText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  disabledButton: {
    opacity: 0.6,
  },
});
