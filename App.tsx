import { useEffect } from "react";
import { Provider } from "react-redux";
import { NavigationContainer } from "@react-navigation/native";

import { store } from "./src/store/store";
import RootNavigator from "./src/navigation/RootNavigator";

import { getAuthSession } from "./src/features/auth/authStorage";
import {
  setCredentials,
  setAuthInitialized,
} from "./src/features/auth/authSlice";

export default function App() {
  useEffect(() => {
    const restoreSession = async () => {
      try {
        // Retrieve the previously saved authentication session.
        const session = await getAuthSession();

        // Restore authentication state if a token exists.
        if (session.token) {
          store.dispatch(
            setCredentials({
              token: session.token,
              firstName: session.firstName,
            })
          );
        }
      } catch (error) {
        console.error(
          "Failed to restore authentication session:",
          error
        );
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