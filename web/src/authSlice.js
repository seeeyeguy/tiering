import { createSlice } from "@reduxjs/toolkit";

export const authSlice = createSlice({
  name: "authSlice",
  initialState: { mode: "dev", user: "Developer", sign_in: false, userTimeout: null },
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
    setUserTimeout(slice, action) {
      slice.userTimeout = action.payload;
    },
  },
});

export const authActions = authSlice.actions;
export const { setMode, setUser, setSignIn, setUserTimeout } = authSlice.actions;

export const authReducer = authSlice.reducer;
