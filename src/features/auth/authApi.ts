
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  AuthUser,
  RefreshRequest,
  RefreshResponse,
} from "./authTypes";

const BASE_URL = "https://dummyjson.com";

// Custom error class for identifying API and network errors.
export class AuthApiError extends Error {
  status: number | undefined;
  isNetworkError: boolean;

  constructor(
    message: string,
    status?: number,
    isNetworkError = false
  ) {
    super(message);

    this.name = "AuthApiError";
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

// Reusable function for sending API requests.
async function request<T>(
  endpoint: string,
  options: RequestInit
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${BASE_URL}${endpoint}`, options);
  } catch {
    throw new AuthApiError(
      "Unable to connect. Please check your internet connection.",
      undefined,
      true
    );
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new AuthApiError(
      "The server returned an invalid response.",
      response.status
    );
  }

  if (!response.ok) {
    const errorMessage =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Something went wrong. Please try again.";

    throw new AuthApiError(errorMessage, response.status);
  }

  return data as T;
}

// Reusable function for sending POST requests.
async function postRequest<T>(
  endpoint: string,
  body: unknown
): Promise<T> {
  return request<T>(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

// Login with an existing DummyJSON user.
export function loginUser(
  credentials: LoginRequest
): Promise<LoginResponse> {
  return postRequest<LoginResponse>(
    "/auth/login",
    credentials
  );
}

// Simulate registering a new user.
export function registerUser(
  userDetails: RegisterRequest
): Promise<RegisterResponse> {
  return postRequest<RegisterResponse>(
    "/users/add",
    userDetails
  );
}

// Retrieve the currently authenticated user.
export function getCurrentUser(
  accessToken: string
): Promise<AuthUser> {
  return request<AuthUser>("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

// Refresh an expired authentication session.
export function refreshAuthSession(
  credentials: RefreshRequest
): Promise<RefreshResponse> {
  return postRequest<RefreshResponse>(
    "/auth/refresh",
    credentials
  );
}
