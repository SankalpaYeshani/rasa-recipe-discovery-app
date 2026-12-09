
export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface LoginResponse extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
}

export interface RegisterResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
}

// Request used to refresh an authentication session.
export interface RefreshRequest {
  refreshToken: string;
}

// Response returned after refreshing authentication tokens.
export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}
