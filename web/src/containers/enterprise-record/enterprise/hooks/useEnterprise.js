import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "appStore";
import {
  useGetEnterpriseRecordQuery,
  useSaveAsNewEnterpriseMutation,
  useSaveEnterpriseMutation,
  // useMarkProjectInactiveMutation,
} from "services/api";
import { isNonNil } from "utils/fieldHelpers";
import {
  updateEtrField,
  updateEtrFields,
} from "containers/enterprise-record/enterprise/enterpriseSlice";

/**
 * Enterprise state selector.
 */
export const useEnterpriseSlice = () => {
  const state = useAppSelector(appState => appState.enterprise);
  return useMemo(() => ({ state }), [state]);
};

/**
 * Determines whether a fetch project call should be skipped or not based on the
 * provided payload. Returns `false` if the paylaod contains the required fields, `true`
 * otherwise.
 * @param {object} payload Get project payload specifying either `etr_id`,
 * `etr_name` and `etr_number`, or `etr_version_id`.
 */
const shouldSkip = payload => {
  if (isNonNil(payload?.etr_id)) {
    return false;
  }
  if (isNonNil(payload?.etr_number) && isNonNil(payload?.etr_name)) {
    return false;
  }
  if (isNonNil(payload?.etr_version_id)) {
    return false;
  }
  return true;
};

export const useEnterprise = etr_id => {
  // Store the current query args
  const [payload, setPayload] = useState({ etr_id });
  const dispatch = useAppDispatch();
  const { state } = useEnterpriseSlice();
  const { data, error, isLoading } = useGetEnterpriseRecordQuery(payload, {
    skip: shouldSkip(payload),
    refetchOnMountOrArgChange: 30,
  });
  const [saveEnterprise] = useSaveEnterpriseMutation();
  const [saveAsNewEnterprise] = useSaveAsNewEnterpriseMutation();
  // const [markInactive] = useMarkProjectInactiveMutation();

  /**
   * Update current enterprise record state. Accepts either a partial state object or a
   * key/value payload, where `key` is a `EnterpriseState` key and value is the new
   * value to assign.
   */
  const updateEtrState = useCallback(
    (updateOrKey, value = null) => {
      if (typeof updateOrKey === "object") {
        dispatch(updateEtrFields(updateOrKey));
      } else {
        dispatch(updateEtrField({ key: updateOrKey, value }));
      }
    },
    [dispatch]
  );

  //  TODO: Add markEtrInactive
  const mutations = useMemo(
    () => ({ setPayload, updateEtrState, saveEnterprise, saveAsNewEnterprise }),
    [saveEnterprise, saveAsNewEnterprise, setPayload, updateEtrState]
  );

  // Whenever the current project's data is refetched, or a new project is loaded,
  // update the enterprise slice with the new data.
  useEffect(() => {
    dispatch(updateEtrFields(data ?? {}));
  }, [data, dispatch]);

  return {
    state,
    enterprise: state?.id ?? null,
    mutations,
    oldName: data?.etr_name ?? null,
    isLoading,
    error,
  };
};
