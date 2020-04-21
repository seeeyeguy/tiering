// @flow
import React from "react";

export type ChangeQuery = {
  startDate: Date,
  endDate: Date,
  queryType: string,
  revisions: Object,
  leftProject: int,
  rightProject: int,
};

export const getOneMonthAgo = () => {
  const date = new Date();
  date.setMonth(date.getMonth() - 1);
  return date;
};

export const getTomorrow = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date;
};

export const defaultChangeQuery = {
  startDate: getOneMonthAgo(),
  endDate: new Date(),
  queryType: "ALL_CHANGED",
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
