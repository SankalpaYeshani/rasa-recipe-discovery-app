
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  token: null, //stores the authentication token in Redux state.
  isAuthenticated: false, //tells us whether the user is logged in.
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    //updates the state after successful login.
    setCredentials: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
      state.isAuthenticated = true;
    },
    //clears the authentication state.
    logout: (state) => {
      state.token = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;

export default authSlice.reducer;
