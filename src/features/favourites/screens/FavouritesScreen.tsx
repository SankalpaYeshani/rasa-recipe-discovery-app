
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { FavouritesStackParamList } from "../../../navigation/types";
import RecipeCard from "../../recipes/components/RecipeCard";

import {
  useAppDispatch,
  useAppSelector,
} from "../../../store/hooks";

import {
  removeFavourite,
  selectFavouriteRecipes,
} from "../favouritesSlice";

import type { FavouriteRecipe } from "../favouriteTypes";

import { useAppTheme } from "../../theme/useAppTheme";
import type { AppTheme } from "../../../theme/themes";

type Props = NativeStackScreenProps<
  FavouritesStackParamList,
  "FavouritesList"
>;

function createStyles(theme: AppTheme) {
  const colors = theme.colors;

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },

    container: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 16,
      backgroundColor: colors.background,
    },

    // Header
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 12,
      marginBottom: 24,
    },

    headerTextContainer: {
      flex: 1,
      gap: 4,
    },

    headerTitle: {
      fontSize: 26,
      lineHeight: 32,
      fontWeight: "800",
      letterSpacing: -0.5,
      color: colors.text,
    },

    headerSubtitle: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.textSecondary,
    },

    // Saved Count Badge
    countBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginTop: 4,
      borderRadius: 20,
      backgroundColor: colors.surfaceSecondary,
    },

    countText: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: "600",
      color: colors.text,
    },

    // Recipe Grid
    gridContent: {
      paddingBottom: 24,
    },

    gridRow: {
      gap: 16,
      marginBottom: 16,
    },

    // Empty State
    emptyState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
      paddingBottom: 40,
      gap: 14,
    },

    emptyIconContainer: {
      width: 64,
      height: 64,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 32,
      backgroundColor: colors.tint,
    },

    emptyTitle: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: "700",
      color: colors.text,
      textAlign: "center",
    },

    emptyDescription: {
      fontSize: 15,
      lineHeight: 22,
      color: colors.textSecondary,
      textAlign: "center",
    },

    discoverButton: {
      minHeight: 48,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
      paddingVertical: 12,
      marginTop: 4,
      borderRadius: 12,
      backgroundColor: colors.primary,
    },

    discoverButtonText: {
      fontSize: 16,
      lineHeight: 22,
      fontWeight: "700",
      color: colors.primaryText,
    },

    // Removal Confirmation Dialog
    modalOverlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
      backgroundColor: colors.modalOverlay,
    },

    dialogCard: {
      width: "100%",
      maxWidth: 340,
      padding: 24,
      gap: 16,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      elevation: 5,
    },

    dialogTitle: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: "700",
      color: colors.text,
    },

    dialogDescription: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.textSecondary,
    },

    dialogActions: {
      flexDirection: "row",
      gap: 12,
    },

    cancelButton: {
      flex: 1,
      minHeight: 44,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },

    cancelButtonText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },

    confirmButton: {
      flex: 1,
      minHeight: 44,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: colors.danger,
    },

    confirmButtonText: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.mode === "dark" ? "#1E1512" : "#FFFFFF",
    },
  });
}

export default function FavouritesScreen({
  navigation,
}: Props) {
  const { theme } = useAppTheme();

  const styles = useMemo(
    () => createStyles(theme),
    [theme]
  );

  // Retrieve the authenticated user's ID.
  const userId = useAppSelector((state) => state.auth.userId);

  // Access Redux dispatch.
  const dispatch = useAppDispatch();

  // Retrieve only the current user's saved recipes.
  const favourites = useAppSelector(selectFavouriteRecipes);

  // Removal confirmation state.
  const [selectedRecipe, setSelectedRecipe] =
    useState<FavouriteRecipe | null>(null);

  const [isDialogVisible, setIsDialogVisible] =
    useState(false);

  // Open the removal confirmation dialog.
  const handleRemoveRequest = (recipe: FavouriteRecipe) => {
    setSelectedRecipe(recipe);
    setIsDialogVisible(true);
  };

  // Cancel recipe removal.
  const handleCancelRemove = () => {
    setIsDialogVisible(false);
    setSelectedRecipe(null);
  };

  // Remove the selected recipe from the current user's favourites.
  const handleConfirmRemove = () => {
    if (!selectedRecipe || userId === null) {
      return;
    }

    dispatch(
      removeFavourite({
        userId,
        recipeId: selectedRecipe.idMeal,
      })
    );

    setIsDialogVisible(false);
    setSelectedRecipe(null);
  };

  // Open the selected recipe details.
  const handleOpenRecipe = (recipeId: string) => {
    navigation.navigate("RecipeDetails", {
      recipeId,
    });
  };

  // Navigate to Discover from the empty state.
  const handleDiscoverPress = () => {
    navigation.getParent()?.navigate("Home" as never);
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top"]}
    >
      <StatusBar style={theme.statusBar} />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>
              My Favourites
            </Text>

            <Text style={styles.headerSubtitle}>
              Your saved recipes in one place.
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {favourites.length} saved
            </Text>
          </View>
        </View>

        {/* Saved Recipes Grid */}
        {favourites.length > 0 ? (
          <FlatList
            data={favourites}
            keyExtractor={(item) => item.idMeal}
            numColumns={2}
            columnWrapperStyle={styles.gridRow}
            contentContainerStyle={styles.gridContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <RecipeCard
                recipe={item}
                onPress={() =>
                  handleOpenRecipe(item.idMeal)
                }
                onFavouritePress={() =>
                  handleRemoveRequest(item)
                }
              />
            )}
          />
        ) : (
          /* Empty Favourites State */
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Feather
                name="heart"
                size={32}
                color={theme.colors.accent}
              />
            </View>

            <Text style={styles.emptyTitle}>
              No favourites yet
            </Text>

            <Text style={styles.emptyDescription}>
              Save recipes you love and find them here.
            </Text>

            <Pressable
              style={styles.discoverButton}
              onPress={handleDiscoverPress}
              accessibilityRole="button"
              accessibilityLabel="Discover recipes"
              accessibilityHint="Opens the Discover screen to browse recipes"
            >
              <Text style={styles.discoverButtonText}>
                Discover Recipes
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Remove Favourite Confirmation Dialog */}
      <Modal
        visible={isDialogVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancelRemove}
      >
        <View
          style={styles.modalOverlay}
          accessibilityViewIsModal
        >
          <View style={styles.dialogCard}>
            <Text
              style={styles.dialogTitle}
              accessibilityRole="header"
            >
              Remove from Favourites?
            </Text>

            <Text style={styles.dialogDescription}>
              {selectedRecipe
                ? `Remove "${selectedRecipe.strMeal}" from your saved recipes?`
                : "This recipe will be removed from your saved list."}
            </Text>

            {/* Confirmation Actions */}
            <View style={styles.dialogActions}>
              <Pressable
                hitSlop={2}
                style={styles.cancelButton}
                onPress={handleCancelRemove}
                accessibilityRole="button"
                accessibilityLabel="Cancel removal"
                accessibilityHint="Keeps this recipe in your favourites"
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                hitSlop={2}
                style={styles.confirmButton}
                onPress={handleConfirmRemove}
                disabled={userId === null}
                accessibilityRole="button"
                accessibilityLabel="Confirm recipe removal"
                accessibilityHint="Removes this recipe from your favourites"
                accessibilityState={{
                  disabled: userId === null,
                }}
              >
                <Text style={styles.confirmButtonText}>
                  Remove
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
