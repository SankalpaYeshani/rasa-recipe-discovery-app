
import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "rasa_auth_token";
const REFRESH_TOKEN_KEY = "rasa_refresh_token";
const FIRST_NAME_KEY = "rasa_auth_first_name";
const USER_ID_KEY = "rasa_auth_user_id";

export interface StoredAuthSession {
  accessToken: string | null;
  refreshToken: string | null;
  firstName: string | null;
  userId: number | null;
}

// Save authentication information securely.
export async function saveAuthSession(
  accessToken: string,
  refreshToken: string,
  firstName: string,
  userId: number | null
): Promise<void> {
  if (!accessToken || !refreshToken || !firstName.trim()) {
    throw new Error("Incomplete authentication session.");
  }

  try {
    await SecureStore.setItemAsync(
      ACCESS_TOKEN_KEY,
      accessToken
    );

    await SecureStore.setItemAsync(
      REFRESH_TOKEN_KEY,
      refreshToken
    );

    await SecureStore.setItemAsync(
      FIRST_NAME_KEY,
      firstName
    );

    if (userId !== null) {
      await SecureStore.setItemAsync(
        USER_ID_KEY,
        String(userId)
      );
    } else {
      await SecureStore.deleteItemAsync(USER_ID_KEY);
    }
  } catch (error) {
    // Remove partially saved session data if saving fails.
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY).catch(
        () => undefined
      ),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY).catch(
        () => undefined
      ),
      SecureStore.deleteItemAsync(FIRST_NAME_KEY).catch(
        () => undefined
      ),
      SecureStore.deleteItemAsync(USER_ID_KEY).catch(
        () => undefined
      ),
    ]);

    throw error;
  }
}

// Retrieve the saved authentication session.
export async function getAuthSession(): Promise<StoredAuthSession> {
  const [
    accessToken,
    refreshToken,
    firstName,
    storedUserId,
  ] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.getItemAsync(FIRST_NAME_KEY),
    SecureStore.getItemAsync(USER_ID_KEY),
  ]);

  const parsedUserId = storedUserId
    ? Number(storedUserId)
    : null;

  return {
    accessToken,
    refreshToken,
    firstName,
    userId:
      parsedUserId !== null &&
      Number.isInteger(parsedUserId) &&
      parsedUserId > 0
        ? parsedUserId
        : null,
  };
}

// Remove all saved authentication information.
export async function removeAuthSession(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(FIRST_NAME_KEY),
    SecureStore.deleteItemAsync(USER_ID_KEY),
  ]);
}
