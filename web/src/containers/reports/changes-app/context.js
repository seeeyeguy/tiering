// @flow
import React from "react";

export type ChangeQuery = {
  startDate: Date,
  endDate: Date,
  queryType: string,
  source: string,
  revisions: Object,
  leftProject: int,
  rightProject: int,
};

export const getOneMonthAgo = () => {
  const date = new Date();
  date.setMonth(date.getMonth() - 1);
  date.setHours(0);
  date.setMinutes(0);
  date.setSeconds(0);
  return date;
};

export const getMidnight = () => {
  const date = new Date();
  date.setHours(23);
  date.setMinutes(59);
  date.setSeconds(59);
  return date;
};

export const defaultChangeQuery = {
  startDate: getOneMonthAgo(),
  endDate: getMidnight(),
  queryType: "ALL_CHANGED",
  source: "ALL",
  revisions: {},
  leftProject: null,
  rightProject: null,
};

export type ProviderState = {
  state: ChangeQuery,
  setState: obj => ChangeQuery,
};

const ChangeQueryContext = React.createContext<ProviderState>({});

export const useChangeQuery = () => {
  const [state, setState] = React.useContext(ChangeQueryContext);

  return [state, setState];
};

export const ChangeQueryProvider = ({ children }: { children: React.Node }) => {
  const [state, setState] = React.useState<ChangeQuery>(defaultChangeQuery);

  return (
    <ChangeQueryContext.Provider value={[state, setState]}>
      {children}
    </ChangeQueryContext.Provider>
  );
};
