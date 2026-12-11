import { useEffect, useMemo, useState } from "react";
import { Provider } from "react-redux";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { Animated, Easing, View } from "react-native";
import { PersistGate } from "redux-persist/integration/react";

import { store, persistor } from "./src/store/store";
import RootNavigator from "./src/navigation/RootNavigator";
import SplashScreen from "./src/features/auth/screens/SplashScreen";
import { useAppTheme } from "./src/features/theme/useAppTheme";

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

const SPLASH_DURATION_MS = 2000;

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

// Apply the saved theme to the application root and navigation.
function AppContent({
  isSplashComplete,
  splashProgress,
}: {
  isSplashComplete: boolean;
  splashProgress: Animated.Value;
}) {
  const { theme, isDark } = useAppTheme();

  const navigationTheme = useMemo(() => {
    const baseTheme = isDark ? DarkTheme : DefaultTheme;

    return {
      ...baseTheme,
      colors: {
        ...baseTheme.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.accent,
      },
    };
  }, [isDark, theme]);

  if (!isSplashComplete) {
    return <SplashScreen progress={splashProgress} />;
  }

  return (
    <>
      <StatusBar style={theme.statusBar} />

      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
        }}
      >
        <View style={{ flex: 1 }}>
          <NavigationContainer theme={navigationTheme}>
            <RootNavigator />
          </NavigationContainer>
        </View>
      </View>
    </>
  );
}

export default function App() {
  const [splashProgress] = useState(
    () => new Animated.Value(0)
  );
  const [isSplashComplete, setIsSplashComplete] = useState(false);

  useEffect(() => {
    splashProgress.setValue(0);

    const animation = Animated.timing(splashProgress, {
      toValue: 100,
      duration: SPLASH_DURATION_MS,
      easing: Easing.linear,
      useNativeDriver: false,
    });

    animation.start(({ finished }) => {
      if (finished) {
        setIsSplashComplete(true);
      }
    });

    return () => animation.stop();
  }, [splashProgress]);

  // Restore the user's authentication session when the application starts.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        // Retrieve the saved authentication session.
        const session = await getAuthSession();

        const { accessToken, refreshToken, firstName, userId } = session;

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
                userId: user.id,
              })
            );

            // Update saved user information if it has changed.
            if (
              refreshToken &&
              restoredFirstName &&
              (
                restoredFirstName !== firstName ||
                userId !== user.id
              )
            ) {
              try {
                await saveAuthSession(
                  accessToken,
                  refreshToken,
                  restoredFirstName,
                  user.id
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
            // Preserve the saved session when validation fails temporarily.
            if (
              isTemporaryApiFailure(validationError) ||
              !isInvalidAccessToken(validationError)
            ) {
              store.dispatch(
                setCredentials({
                  token: accessToken,
                  firstName,
                  userId,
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
                  userId,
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
                userId,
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

        // Keep the existing first name and user ID when available.
        let restoredFirstName = firstName?.trim() || null;
        let restoredUserId = userId;

        // Retrieve account information if the saved name or ID is missing.
        if (!restoredFirstName || restoredUserId === null) {
          try {
            const refreshedUser = await getCurrentUser(
              refreshedSession.accessToken
            );

            restoredFirstName =
              refreshedUser.firstName?.trim() || restoredFirstName;

            restoredUserId = refreshedUser.id;
          } catch (profileError) {
            // Clear the session if the refreshed access token is rejected.
            if (isInvalidAccessToken(profileError)) {
              await removeAuthSession();
              return;
            }

            // Preserve the saved session if the profile cannot be retrieved.
            if (accessToken) {
              store.dispatch(
                setCredentials({
                  token: accessToken,
                  firstName,
                  userId,
                })
              );
            }

            return;
          }
        }

        // Ensure the user's first name is available.
        if (!restoredFirstName) {
          await removeAuthSession();
          return;
        }

        // Step 4: Save the newly generated tokens securely.
        try {
          await saveAuthSession(
            refreshedSession.accessToken,
            refreshedSession.refreshToken,
            restoredFirstName,
            restoredUserId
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
            userId: restoredUserId,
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

    void restoreSession();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate
        loading={<SplashScreen progress={splashProgress} />}
        persistor={persistor}
      >
        <AppContent
          isSplashComplete={isSplashComplete}
          splashProgress={splashProgress}
        />
      </PersistGate>
    </Provider>
  );
}