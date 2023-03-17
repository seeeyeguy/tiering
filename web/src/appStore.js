import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "authSlice";
import { calculatorReducer } from "containers/score-calculator/calculator/calcSlice";
import { enterpriseReducer } from "containers/enterprise-record/enterprise/enterpriseSlice";
import { useDispatch, useSelector } from "react-redux";
import { api } from "services/api";

const middleware = [api.middleware];
// if (process.env.NODE_ENV === "development") {
//   // eslint-disable-next-line global-require
//   const { logger } = require(`redux-logger`);
//   middleware.push(logger);
// }

export const store = configureStore({
  reducer: {
    auth: authReducer,
    calculator: calculatorReducer,
    enterprise: enterpriseReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(middleware),
});

/** @typedef {ReturnType<typeof store.getState>} AppState */
/** @typedef {typeof store.dispatch} AppDispatch */

/** @type {() => AppDispatch} */
export const useAppDispatch = () => useDispatch();

/** @type {import("react-redux").TypedUseSelectorHook<AppState>} */
export const useAppSelector = useSelector;
