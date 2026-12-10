
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import { mealsApi } from "../features/recipes/mealsApi";
import favouritesReducer from "../features/favourites/favouritesSlice";

export const store = configureStore({
  reducer: {
  auth: authReducer,

  favourites: favouritesReducer,

  // RTK Query API reducer
  [mealsApi.reducerPath]: mealsApi.reducer,
},

  // RTK Query middleware handles API requests and caching.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(mealsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
