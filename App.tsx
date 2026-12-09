
import { useEffect } from "react";
import { Provider } from "react-redux";
import { NavigationContainer } from "@react-navigation/native";

import { store } from "./src/store/store";
import RootNavigator from "./src/navigation/RootNavigator";

import {
  AuthApiError,
  getCurrentUser,
  refreshAuthSession,
} from "./src/features/auth/authApi";

import {
  getAuthSession,
  saveAuthSession,
  removeAuthSession,
} from "./src/features/auth/authStorage";

import {
  setCredentials,
  setAuthInitialized,
} from "./src/features/auth/authSlice";

// Check whether an error is caused by a temporary network or server problem.
function isTemporaryApiFailure(error: unknown): boolean {
  if (!(error instanceof AuthApiError)) {
    return true;
  }

  return (
    error.isNetworkError ||
    error.status === 408 ||
    error.status === 429 ||
    (typeof error.status === "number" && error.status >= 500)
  );
}

// Check whether the access token was rejected.
function isInvalidAccessToken(error: unknown): boolean {
  return (
    error instanceof AuthApiError &&
    [401, 403].includes(error.status ?? 0)
  );
}

// Check whether the refresh token was rejected.
function isInvalidRefreshToken(error: unknown): boolean {
  return (
    error instanceof AuthApiError &&
    [400, 401, 403].includes(error.status ?? 0)
  );
}

export default function App() {
  useEffect(() => {
    const restoreSession = async () => {
      try {
        // Retrieve the saved authentication session.
        const session = await getAuthSession();

        const { accessToken, refreshToken, firstName } = session;

        // No saved authentication information.
        if (!accessToken && !refreshToken) {
          return;
        }

        // Step 1: Validate the saved access token.
        if (accessToken) {
          try {
            const user = await getCurrentUser(accessToken);

            // Prefer the first name returned by the authenticated-user API.
            const restoredFirstName =
              user.firstName?.trim() || firstName;

            // Restore authentication state in Redux.
            store.dispatch(
              setCredentials({
                token: accessToken,
                firstName: restoredFirstName,
              })
            );

            // Update the saved first name if it has changed.
            if (
              refreshToken &&
              restoredFirstName &&
              restoredFirstName !== firstName
            ) {
              try {
                await saveAuthSession(
                  accessToken,
                  refreshToken,
                  restoredFirstName
                );
              } catch (storageError) {
                console.error(
                  "Unable to update saved user information:",
                  storageError
                );
              }
            }

            return;
          } catch (validationError) {
            // Preserve the saved session when validation cannot be
            // completed because of a temporary problem.
            if (
              isTemporaryApiFailure(validationError) ||
              !isInvalidAccessToken(validationError)
            ) {
              store.dispatch(
                setCredentials({
                  token: accessToken,
                  firstName,
                })
              );

              return;
            }

            // A rejected access token will be handled by token refresh.
          }
        }

        // Step 2: Check whether a refresh token is available.
        if (!refreshToken) {
          await removeAuthSession();
          return;
        }

        // Step 3: Request new authentication tokens.
        let refreshedSession;

        try {
          refreshedSession = await refreshAuthSession({
            refreshToken,
          });
        } catch (refreshError) {
          // Do not delete saved information because of temporary failures.
          if (isTemporaryApiFailure(refreshError)) {
            if (accessToken) {
              store.dispatch(
                setCredentials({
                  token: accessToken,
                  firstName,
                })
              );
            }

            return;
          }

          // Clear the session if the refresh token is rejected.
          if (isInvalidRefreshToken(refreshError)) {
            await removeAuthSession();
            return;
          }

          // Preserve the existing session for other unexpected errors.
          if (accessToken) {
            store.dispatch(
              setCredentials({
                token: accessToken,
                firstName,
              })
            );
          }

          return;
        }

        // Check that the refresh response contains both tokens.
        if (
          !refreshedSession.accessToken ||
          !refreshedSession.refreshToken
        ) {
          await removeAuthSession();
          return;
        }

        // Keep the existing first name. Retrieve it from the API only
        // when it is missing from the previously saved session.
        let restoredFirstName = firstName?.trim() || null;

        if (!restoredFirstName) {
          try {
            const refreshedUser = await getCurrentUser(
              refreshedSession.accessToken
            );

            restoredFirstName =
              refreshedUser.firstName?.trim() || null;
          } catch (profileError) {
            if (isInvalidAccessToken(profileError)) {
              await removeAuthSession();
              return;
            }

            // Keep the saved session if the profile cannot be retrieved.
            if (accessToken) {
              store.dispatch(
                setCredentials({
                  token: accessToken,
                  firstName,
                })
              );
            }

            return;
          }
        }

        if (!restoredFirstName) {
          await removeAuthSession();
          return;
        }

        // Step 4: Save the newly generated tokens securely.
        try {
          await saveAuthSession(
            refreshedSession.accessToken,
            refreshedSession.refreshToken,
            restoredFirstName
          );
        } catch (storageError) {
          console.error(
            "Unable to save refreshed authentication tokens:",
            storageError
          );
          return;
        }

        // Step 5: Restore the authenticated state in Redux.
        store.dispatch(
          setCredentials({
            token: refreshedSession.accessToken,
            firstName: restoredFirstName,
          })
        );
      } catch (error) {
        console.error(
          "Failed to restore authentication session:",
          error
        );
      } finally {
        // Allow RootNavigator to display the appropriate navigation flow.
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
