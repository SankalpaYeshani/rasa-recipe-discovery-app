
import type { ThemeMode } from "../features/theme/themeSlice";

export const lightTheme = {
  mode: "light" as const,
  statusBar: "dark" as const,
  colors: {
    background: "#FFF8EC",
    surface: "#FFFFFF",
    surfaceSecondary: "#F1F5DB",
    surfaceWarm: "#FFF8EC",
    surfaceFeatured: "#FFEEE0",
    text: "#34251F",
    textSecondary: "#746B63",
    primary: "#F79A19",
    primaryText: "#34251F",
    accent: "#EF493D",
    danger: "#CF0F0F",
    border: "#E9DED1",
    placeholder: "#A99B8D",
    inputBackground: "#FFFFFF",
    tint: "#FFEEE0",
    success: "#39834A",
    warning: "#FFE52A",
    modalOverlay: "rgba(52, 37, 31, 0.40)",
    featuredImageOverlay: "rgba(52, 37, 31, 0.40)",
  },
};

export const darkTheme = {
  mode: "dark" as const,
  statusBar: "light" as const,
  colors: {
    background: "#1E1512",
    surface: "#2B1F1A",
    surfaceSecondary: "#362721",
    surfaceWarm: "#2B1F1A",
    surfaceFeatured: "#2B1F1A",
    text: "#FFF8EC",
    textSecondary: "#C7B8AE",
    primary: "#F79A19",
    primaryText: "#34251F",
    accent: "#FF8A7C",
    danger: "#FF8A7C",
    border: "#45342C",
    placeholder: "#A99488",
    inputBackground: "#2B1F1A",
    tint: "#362721",
    success: "#BBCB64",
    warning: "#FFE52A",
    modalOverlay: "rgba(0, 0, 0, 0.65)",
    featuredImageOverlay: "rgba(0, 0, 0, 0.30)",
  },
};

export type AppTheme = {
  mode: ThemeMode;
  statusBar: "light" | "dark";
  colors: {
    [Key in keyof typeof lightTheme.colors]: string;
  };
};

export const themes: Record<ThemeMode, AppTheme> = {
  light: lightTheme,
  dark: darkTheme,
};
