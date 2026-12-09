import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "rasa_auth_token";
const FIRST_NAME_KEY = "rasa_auth_first_name";

export interface StoredAuthSession {
  token: string | null;
  firstName: string | null;
}

// Save the authentication token and first name securely.
export async function saveAuthSession(
  token: string,
  firstName: string
): Promise<void> {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(FIRST_NAME_KEY, firstName);
  } catch (error) {
    // Remove partially saved session data if saving fails.
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => undefined),
      SecureStore.deleteItemAsync(FIRST_NAME_KEY).catch(() => undefined),
    ]);

    throw error;
  }
}

// Retrieve the saved authentication session.
export async function getAuthSession(): Promise<StoredAuthSession> {
  const [token, firstName] = await Promise.all([
    SecureStore.getItemAsync(TOKEN_KEY),
    SecureStore.getItemAsync(FIRST_NAME_KEY),
  ]);

  return {
    token,
    firstName,
  };
}

// Remove the saved authentication session.
export async function removeAuthSession(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEY),
    SecureStore.deleteItemAsync(FIRST_NAME_KEY),
  ]);
}