
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "rasa_auth_token";

// Save the authentication token securely
export async function saveToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

// Retrieve the saved authentication token
export async function getToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

// Remove the saved authentication token
export async function removeToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
