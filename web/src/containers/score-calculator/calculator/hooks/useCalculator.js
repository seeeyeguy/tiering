import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "appStore";
import {
  useGetProjectQuery,
  useMarkProjectInactiveMutation,
  useSaveAsNewTieringMutation,
  useSaveTieringMutation,
} from "services/api";
import { isNonNil } from "utils/fieldHelpers";
import { updateField, updateFields } from "../calcSlice";
import { useTiering } from "./useTiering";

/**
 * Calculator state selector.
 */
export const useCalcSlice = () => {
  const state = useAppSelector(appState => appState.calculator);
  return useMemo(() => ({ state }), [state]);
};

/**
 * Determines whether a fetch project call should be skipped or not based on the
 * provided payload. Returns `false` if the paylaod contains the required fields, `true`
 * otherwise.
 * @param {object} payload Get project payload specifying either `project_id`,
 * `opportunity_id`, `proj_description` and `pa_number`, or `version_id`.
 */
const shouldSkip = payload => {
  if (isNonNil(payload?.project_id)) {
    return false;
  }
  if (isNonNil(payload?.opportunity_id)) {
    return false;
  }
  if (isNonNil(payload?.pa_number) && isNonNil(payload?.proj_description)) {
    return false;
  }
  if (isNonNil(payload?.version_id)) {
    return false;
  }
  return true;
};
/**
 * `useCalculator` provides access to the current Cowculator state, as well as methods
 * to refetch project data manually, update the current state, and evaluate the current
 * state against cached data entry.
 */
export const useCalculator = project_id => {
  // Store the current query args
  const [payload, setPayload] = useState({ project_id });
  const dispatch = useAppDispatch();
  const { state } = useCalcSlice();
  const tiering = useTiering();
  const { data, error, isLoading } = useGetProjectQuery(payload, {
    skip: shouldSkip(payload),
    refetchOnMountOrArgChange: 30,
  });
  const [markInactive] = useMarkProjectInactiveMutation();
  const [saveTiering] = useSaveTieringMutation();
  const [saveAsNewTiering] = useSaveAsNewTieringMutation();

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

  const mutations = useMemo(
    () => ({
      markInactive,
      saveTiering,
      saveAsNewTiering,
      setPayload,
      updateState,
    }),
    [markInactive, saveAsNewTiering, saveTiering, setPayload, updateState]
  );

  // Whenever the current project's data is refetched, or a new project is loaded,
  // update the calculator slice with the new data.
  useEffect(() => {
    dispatch(updateFields(data ?? {}));
  }, [data, dispatch]);

  return {
    state,
    project: state?.id ?? null,
    oldName: data?.proj_description ?? null,
    tiering,
    isLoading,
    error,
    mutations,
  };
};
