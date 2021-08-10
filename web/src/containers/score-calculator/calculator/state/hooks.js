import { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  selectCalcState,
  selectDropdowns,
  selectProposalDropdowns,
  selectTiering,
  selectUIState,
} from "./calcSlice";

export const useTiering = () => {
  const tiering = useSelector(selectTiering);
  return useMemo(() => ({ tiering }), [tiering]);
};

export const useCalcState = () => {
  const calcState = useSelector(selectCalcState);
  return useMemo(() => ({ ...calcState }), [calcState]);
};

export const useCalcUIState = () => {
  const calcUIState = useSelector(selectUIState);
  return useMemo(() => ({ ...calcUIState }), [calcUIState]);
};

export const useDropdowns = () => {
  const dropdowns = useSelector(selectDropdowns);
  return useMemo(() => dropdowns, [dropdowns]);
};

export const useProposalDropdowns = () => {
  const proposalDropdowns = useSelector(selectProposalDropdowns);
  return useMemo(() => proposalDropdowns, [proposalDropdowns]);
};
