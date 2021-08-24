import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "authSlice";
import { calculatorReducer } from "containers/score-calculator/calculator/calcSlice";
import { useDispatch, useSelector } from "react-redux";
import { api } from "services/api";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    calculator: calculatorReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(api.middleware),
});

/** @typedef {ReturnType<typeof store.getState>} AppRootState */
/** @typedef {typeof store.dispatch} AppDispatch */

/** @type {() => AppDispatch} */
export const useAppDispatch = () => useDispatch();

/** @type {import("react-redux").TypedUseSelectorHook<AppRootState>} */
export const useAppSelector = useSelector;
