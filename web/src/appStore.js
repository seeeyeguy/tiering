import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "authSlice";
import { calculatorReducer } from "containers/score-calculator/calculator/calcSlice";
import { useDispatch, useSelector } from "react-redux";
import { createLogger } from "redux-logger";
import { api } from "services/api";

const appLogger = createLogger({
  level: {
    action: "log",
    error: "log",
    nextState: false,
    prevState: false,
  },
  diff: true,
  predicate: (getState, action) =>
    !action.type.startsWith("auth") && // auth state is always the same in dev
    action.type !== "api/subscriptions/unsubscribeQueryResult",
  collapsed: (getState, action) => {
    if (action.type.startsWith("api") || action.type.endsWith("Fields")) {
      return true;
    }
    return false;
  },
});

const middleware = [api.middleware];
if (
  process.env.NODE_ENV === "development" &&
  process.env.REACT_APP_REDUX_LOGGER === true
) {
  middleware.push(appLogger);
}

export const store = configureStore({
  reducer: {
    auth: authReducer,
    calculator: calculatorReducer,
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
