import { createSlice } from "@reduxjs/toolkit";

/** @typedef {import("appStore").AppRootState} RootState */

export const authSlice = createSlice({
  name: "authSlice",
  initialState: { mode: "dev", user: "Developer", sign_in: false },
  reducers: {
    setMode(slice, action) {
      slice.mode = action.payload;
    },
    setUser(slice, action) {
      slice.user = action.payload;
    },
    setSignIn(slice, action) {
      slice.sign_in = action.payload;
    },
  },
});

export const authActions = authSlice.actions;
export const { setMode, setUser } = authSlice.actions;
export const selectUser = (/** @type {RootState} */ state) => state.auth.user;
export const selectMode = (/** @type {RootState} */ state) => state.auth.mode;
export const selectSignIn = (/** @type {RootState} */ state) => state.auth.sign_in;

export const authReducer = authSlice.reducer;
