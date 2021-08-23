import { configureStore } from "@reduxjs/toolkit";
import { calculatorReducer } from "containers/score-calculator/calculator/state/calcSlice";
import { useDispatch, useSelector } from "react-redux";
import { miscApi } from "services/misc";
import { projectApi } from "services/project";
import { tieringApi } from "services/tiering";

export const store = configureStore({
  reducer: {
    [projectApi.reducerPath]: projectApi.reducer,
    [tieringApi.reducerPath]: tieringApi.reducer,
    [miscApi.reducerPath]: miscApi.reducer,
    calculator: calculatorReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(
      projectApi.middleware,
      tieringApi.middleware,
      miscApi.middleware
    ),
});

/** @typedef {ReturnType<typeof store.getState>} AppRootState */
/** @typedef {typeof store.dispatch} AppDispatch */

/** @type {() => import("@reduxjs/toolkit").Dispatch<AppDispatch>} */
export const useAppDispatch = () => useDispatch();

/** @type {import("react-redux").TypedUseSelectorHook<AppRootState} */
export const useAppSelector = useSelector;
