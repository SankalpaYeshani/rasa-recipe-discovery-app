
import { configureStore } from "@reduxjs/toolkit";
import {
  persistStore,
  type Persistor,
} from "redux-persist";
import AsyncStorage from "@react-native-async-storage/async-storage";

import themeReducer, { setThemeMode } from "../themeSlice";
import { createPersistedThemeReducer } from "../themePersist";
import { themes } from "../../../theme/themes";

// Mock AsyncStorage to keep tests independent of the device.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

// Create an isolated Redux store without persistence timeout timers.
const createTestStore = () =>
  configureStore({
    reducer: {
      theme: createPersistedThemeReducer({
        timeout: 0,
      }),
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
      }),
  });

// Wait until Redux Persist restores the saved state.
const waitForRehydration = (persistor: Persistor): Promise<void> =>
  new Promise((resolve) => {
    const unsubscribe = persistor.subscribe(() => {
      if (persistor.getState().bootstrapped) {
        unsubscribe();
        resolve();
      }
    });

    if (persistor.getState().bootstrapped) {
      unsubscribe();
      resolve();
    }
  });

// Track persistors so each test can clean up its storage operations.
let activePersistors: Persistor[] = [];

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(async () => {
  await Promise.all(
    activePersistors.map((persistor) => persistor.flush())
  );

  activePersistors.forEach((persistor) => persistor.pause());

  activePersistors = [];

  await AsyncStorage.clear();
});

describe("Theme Redux Slice", () => {
  // Verify that the application starts with Light Mode.
  it("should use Light Mode as the initial theme", () => {
    const state = themeReducer(undefined, {
      type: "unknown",
    });

    expect(state.mode).toBe("light");
  });

  // Verify that the theme can switch to Dark Mode.
  it("should switch to Dark Mode", () => {
    const state = themeReducer(
      undefined,
      setThemeMode("dark")
    );

    expect(state.mode).toBe("dark");
  });

  // Verify that the theme can switch back to Light Mode.
  it("should switch back to Light Mode", () => {
    const darkState = themeReducer(
      undefined,
      setThemeMode("dark")
    );

    const lightState = themeReducer(
      darkState,
      setThemeMode("light")
    );

    expect(lightState.mode).toBe("light");
  });
});

describe("Theme Configuration", () => {
  // Verify that Light Mode selects the correct configuration.
  it("should return the Light Theme configuration", () => {
    const selectedTheme = themes.light;

    expect(selectedTheme.mode).toBe("light");
    expect(selectedTheme.statusBar).toBe("dark");
    expect(selectedTheme.colors.background).toBe("#FFF8EC");
    expect(selectedTheme.colors.surface).toBe("#FFFFFF");
    expect(selectedTheme.colors.surfaceSecondary).toBe("#F1F5DB");
    expect(selectedTheme.colors.surfaceWarm).toBe("#FFF8EC");
    expect(selectedTheme.colors.surfaceFeatured).toBe("#FFEEE0");
  });

  // Verify that Dark Mode selects the correct configuration.
  it("should return the Dark Theme configuration", () => {
    const selectedTheme = themes.dark;

    expect(selectedTheme.mode).toBe("dark");
    expect(selectedTheme.statusBar).toBe("light");
    expect(selectedTheme.colors.background).toBe("#1E1512");
    expect(selectedTheme.colors.surface).toBe("#2B1F1A");
    expect(selectedTheme.colors.surfaceSecondary).toBe("#362721");
    expect(selectedTheme.colors.surfaceWarm).toBe("#2B1F1A");
    expect(selectedTheme.colors.surfaceFeatured).toBe("#2B1F1A");
  });
});

describe("Theme Preference Persistence", () => {
  // Verify that the selected theme is saved in AsyncStorage.
  it("should save the selected Dark Mode preference", async () => {
    const store = createTestStore();
    const persistor = persistStore(store);

    activePersistors.push(persistor);

    await waitForRehydration(persistor);

    store.dispatch(setThemeMode("dark"));

    await persistor.flush();

    const savedTheme = await AsyncStorage.getItem(
      "persist:rasa-theme"
    );

    expect(savedTheme).not.toBeNull();

    const parsedTheme = JSON.parse(savedTheme ?? "{}");

    expect(parsedTheme.mode).toBe('"dark"');
  });

  // Verify that the saved theme is restored after creating a new store.
  it("should restore Dark Mode after application restart", async () => {
    const firstStore = createTestStore();
    const firstPersistor = persistStore(firstStore);

    activePersistors.push(firstPersistor);

    await waitForRehydration(firstPersistor);

    firstStore.dispatch(setThemeMode("dark"));

    await firstPersistor.flush();

    // Simulate an application restart with a new Redux store.
    const secondStore = createTestStore();
    const secondPersistor = persistStore(secondStore);

    activePersistors.push(secondPersistor);

    await waitForRehydration(secondPersistor);

    expect(secondStore.getState().theme.mode).toBe("dark");
  });
});
