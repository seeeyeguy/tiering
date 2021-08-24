import { useCallback, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "appStore";
import { useGetProjectQuery } from "services/api";
import { updateField, updateFields } from "../calcSlice";
import { useTiering } from "./useTiering";

/**
 * `useCalculator` provides access to the current Cowculator state, as well as methods
 * to refetch project data manually, update the current state, and evaluate the current
 * state against cached data entry.
 */
export const useCalculator = project_id => {
  const dispatch = useAppDispatch();
  const state = useAppSelector(s => s.calculator);
  const tiering = useTiering();
  const [oldName, setOldName] = useState(null);
  const { data, error, isLoading, refetch } = useGetProjectQuery(project_id, {
    skip: !project_id,
    refetchOnMountOrArgChange: 30,
  });

  /**
   * Update current calculator state. Accepts either a partial state object or a
   * key/value payload, where `key` is a `CalculatorState` key and value is the new
   * value to assign.
   */
  const updateState = useCallback(
    (updateOrKey, value = null) => {
      if (typeof updateOrKey === "object") {
        dispatch(updateFields(updateOrKey));
      } else {
        dispatch(updateField({ key: updateOrKey, value }));
      }
    },
    [dispatch]
  );

  // Whenever the current project's data is refetched, or a new project is loaded,
  // update the calculator slice with the new data.
  useEffect(() => {
    // * `data` may be undefined so default to to empty object and use optional chaining
    dispatch(updateFields(data ?? {}));
    setOldName(data?.proj_description ?? null);
  }, [data, dispatch]);

  return {
    state,
    tiering,
    oldName,
    isLoading,
    error,
    refetch,
    updateState,
  };
};
