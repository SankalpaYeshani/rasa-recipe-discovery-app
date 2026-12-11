import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  persistReducer,
  type PersistConfig,
} from "redux-persist";

import themeReducer, { type ThemeState } from "./themeSlice";

// Persist only the selected theme mode using AsyncStorage.
const themePersistConfig: PersistConfig<ThemeState> = {
  key: "rasa-theme",
  storage: AsyncStorage,
  version: 1,
  whitelist: ["mode"],
};

// Create a persisted theme reducer with optional configuration.
export function createPersistedThemeReducer(
  options: Pick<PersistConfig<ThemeState>, "timeout"> = {}
) {
  return persistReducer(
    {
      ...themePersistConfig,
      ...options,
    },
    themeReducer
  );
}

// Export the reducer used by the application store.
export const persistedThemeReducer = createPersistedThemeReducer();