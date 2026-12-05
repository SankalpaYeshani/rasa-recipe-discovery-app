import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from "./authTypes";

const BASE_URL = "https://dummyjson.com";

// Reusable function for sending POST requests
async function postRequest<T>(
  endpoint: string,
  body: LoginRequest | RegisterRequest
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      "Unable to connect. Please check your internet connection."
    );
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    const errorMessage =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Something went wrong. Please try again.";

    throw new Error(errorMessage);
  }

  return data as T;
}

// Login with an existing DummyJSON user
export function loginUser(
  credentials: LoginRequest
): Promise<LoginResponse> {
  return postRequest<LoginResponse>("/auth/login", credentials);
}

// Simulate registering a new user
export function registerUser(
  userDetails: RegisterRequest
): Promise<RegisterResponse> {
  return postRequest<RegisterResponse>("/users/add", userDetails);
}