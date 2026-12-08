
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

const initialState: AuthState = {
  token: null,
  isAuthenticated: false,
  isInitialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Updates the state after successful login or session restoration.
    setCredentials: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
      state.isAuthenticated = true;
    },

    // Clears the authentication state.
    logout: (state) => {
      state.token = null;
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
