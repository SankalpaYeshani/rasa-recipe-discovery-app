
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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

type Props = NativeStackScreenProps<
  FavouritesStackParamList,
  "FavouritesList"
>;

export default function FavouritesScreen({
  navigation,
}: Props) {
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
                color="#EF493D"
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
        <View style={styles.modalOverlay}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>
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
                style={styles.cancelButton}
                onPress={handleCancelRemove}
                accessibilityRole="button"
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={styles.confirmButton}
                onPress={handleConfirmRemove}
                disabled={userId === null}
                accessibilityRole="button"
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF8EC",
  },

  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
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
    color: "#34251F",
  },

  headerSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#746B63",
  },

  // Saved Count Badge
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 4,
    borderRadius: 20,
    backgroundColor: "#F1F5DB",
  },

  countText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
    color: "#34251F",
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
    backgroundColor: "#FFEEE0",
  },

  emptyTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    color: "#34251F",
    textAlign: "center",
  },

  emptyDescription: {
    fontSize: 15,
    lineHeight: 22,
    color: "#746B63",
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
    backgroundColor: "#F79A19",
  },

  discoverButtonText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    color: "#34251F",
  },

  // Removal Confirmation Dialog
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    backgroundColor: "rgba(52,37,31,0.40)",
  },

  dialogCard: {
    width: "100%",
    maxWidth: 340,
    padding: 24,
    gap: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E9DED1",
    backgroundColor: "#FFFFFF",
    elevation: 5,
  },

  dialogTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    color: "#34251F",
  },

  dialogDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: "#746B63",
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
    borderColor: "#E9DED1",
    backgroundColor: "#FFFFFF",
  },

  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#34251F",
  },

  confirmButton: {
    flex: 1,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#CF0F0F",
  },

  confirmButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
