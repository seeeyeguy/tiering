import { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  selectCalcState,
  selectDropdowns,
  selectProposalDropdowns,
  selectTiering,
  selectUIState,
} from "./calcSlice";

/**
 * A hook to the tiering score for the loaded project.
 */
export const useTiering = () => {
  const tiering = useSelector(selectTiering);
  return useMemo(() => ({ tiering }), [tiering]);
};

export const useCalcState = () => {
  const calcState = useSelector(selectCalcState);
  return useMemo(() => ({ ...calcState }), [calcState]);
};

/**
 * A hook to the current UI state.
 */
export const useCalcUIState = () => {
  const calcUIState = useSelector(selectUIState);
  return useMemo(() => ({ ...calcUIState }), [calcUIState]);
};

/**
 * A hook to the project status dropdown options.
 */
export const useDropdowns = () => {
  const dropdowns = useSelector(selectDropdowns);
  return useMemo(() => dropdowns, [dropdowns]);
};

/**
 * A hook to the proposal project dropdown options.
 */
export const useProposalDropdowns = () => {
  const proposalDropdowns = useSelector(selectProposalDropdowns);
  return useMemo(() => proposalDropdowns, [proposalDropdowns]);
};
