import React, { useState } from "react";
import moment from "moment";

import BigChangeQueryPanel from "./BigChangeQueryPanel";
import SmallChangeQueryPanel from "./SmallChangeQueryPanel";

import { useChangeQuery, ChangeQueryProvider } from "./context";
import * as API from "./api";

const ChangeAppRoot = () => {
  const [state, setState] = useChangeQuery();
  // setState(defaultChangeQuery);
  console.log(state);

  const [pageIsBig, setPageIsBig] = useState(true);

  // -- Props and functions for the below components --

  const { startDate, endDate, queryType, revisions } = state;

  const setStartDate = date => {
    console.log("Setting start date!");
    setState({ ...state, startDate: date });
  };
  const setEndDate = date => {
    console.log("Setting end date!");
    setState({ ...state, endDate: date });
  };

  const setRevisions = revisions => {
    console.log("Setting revisions!");
    setState({ ...state, revisions });
  };

  React.useEffect(() => {
    if (queryType === "ALL_CHANGED") {
      API.getChangedInDateRange(state.startDate, state.endDate).then(data =>
        setRevisions(data)
      );
    } else if (queryType === "ONLY_NEW") {
      API.getNewInDateRange(state.startDate, state.endDate).then(data =>
        setRevisions(data)
      );
    }
  }, [state.startDate, state.endDate, state.queryType]);

  return (
    <ChangeQueryProvider>
      {pageIsBig ? (
        <BigChangeQueryPanel
          startDate={state.startDate}
          setStartDate={setStartDate}
          endDate={state.endDate}
          setEndDate={setEndDate}
          revisions={revisions}
          setRevisions={setRevisions}
          onChevronClick={() => setPageIsBig(false)}
        />
      ) : (
        <SmallChangeQueryPanel onChevronClick={() => setPageIsBig(true)} />
      )}
    </ChangeQueryProvider>
  );
};

export default ChangeAppRoot;
