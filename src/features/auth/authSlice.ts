import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  token: string | null;
  firstName: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

interface AuthCredentials {
  token: string;
  firstName: string | null;
}

const initialState: AuthState = {
  token: null,
  firstName: null,
  isAuthenticated: false,
  isInitialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Updates the state after successful login or session restoration.
    setCredentials: (
      state,
      action: PayloadAction<AuthCredentials>
    ) => {
      state.token = action.payload.token;
      state.firstName = action.payload.firstName;
      state.isAuthenticated = true;
    },

    // Clears the authentication state.
    logout: (state) => {
      state.token = null;
      state.firstName = null;
      state.isAuthenticated = false;
    },

    // Indicates that the initial session check has finished.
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