
import { useEffect } from "react";
import { Provider } from "react-redux";
import { NavigationContainer } from "@react-navigation/native";

import { store } from "./src/store/store";
import RootNavigator from "./src/navigation/RootNavigator";

import { getToken } from "./src/features/auth/authStorage";
import {
  setCredentials,
  setAuthInitialized,
} from "./src/features/auth/authSlice";

export default function App() {
  useEffect(() => {
    const restoreSession = async () => {
      try {
        // Check whether a token was previously saved.
        const savedToken = await getToken();

        // Restore the authentication state if a token exists.
        if (savedToken) {
          store.dispatch(setCredentials(savedToken));
        }
      } catch (error) {
        console.error("Failed to restore authentication session:", error);
      } finally {
        // Mark the initial authentication check as completed.
        store.dispatch(setAuthInitialized());
      }
    };

    restoreSession();
  }, []);

  return (
    <Provider store={store}>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </Provider>
  );
}
