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
const ChangeQueryContext = React.createContext<ProviderState>({
  state: defaultChangeQuery,
  setState: newState => {
    console.log("Updating state!");
    console.log(newState);
    const newCQ = defaultChangeQuery;
    newCQ.startDate = newState.startDate;
    newCQ.endDate = newState.endDate;
    newCQ.queryType = newState.queryType;
    newCQ.revisions = newState.revisions;
    newCQ.leftProject = newState.leftProject;
    newCQ.rightProject = newState.rightProject;
    return newCQ;
  },
});

export const useChangeQuery = () => {
  const { state, setState } = React.useContext(ChangeQueryContext);

  return [state, setState];
};

export const ChangeQueryProvider = ({ children }: { children: React.Node }) => {
  const [state, setState] = React.useState<ChangeQuery>(defaultChangeQuery);

  return (
    <ChangeQueryContext.Provider value={(state, setState)}>
      {children}
    </ChangeQueryContext.Provider>
  );
};
