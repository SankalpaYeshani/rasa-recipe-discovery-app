
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  token: string | null;
  firstName: string | null;
  userId: number | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

interface AuthCredentials {
  token: string;
  firstName: string | null;
  userId: number | null;
}

const initialState: AuthState = {
  token: null,
  firstName: null,
  userId: null,
  isAuthenticated: false,
  isInitialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Update authentication information after login or session restoration.
    setCredentials: (
      state,
      action: PayloadAction<AuthCredentials>
    ) => {
      state.token = action.payload.token;
      state.firstName = action.payload.firstName;
      state.userId = action.payload.userId;
      state.isAuthenticated = true;
    },

    // Clear authentication information during logout.
    logout: (state) => {
      state.token = null;
      state.firstName = null;
      state.userId = null;
      state.isAuthenticated = false;
    },

    // Mark the initial authentication check as completed.
    setAuthInitialized: (state) => {
      state.isInitialized = true;
    },
  },
});

export const {
  setCredentials,
  logout,
  setAuthInitialized,
} = authSlice.actions;

export default authSlice.reducer;
