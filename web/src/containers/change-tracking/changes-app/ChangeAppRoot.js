import React, { useState } from "react";
import moment from "moment";

import BigChangeQueryPanel from "./BigChangeQueryPanel";
import SmallChangeQueryPanel from "./SmallChangeQueryPanel";
import { useChangeQuery } from "./context";
import * as API from "./api";

const ChangeAppRoot = () => {
  const [pageIsBig, setPageIsBig] = useState(true);

  const [state, setState] = useChangeQuery();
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
    console.log(
      `Setting revisions! Got ${Object.keys(revisions).length} results!`
    );
    setState({ ...state, revisions });
  };

  const setQueryType = queryType => {
    console.log("Setting query type!");
    setState({ ...state, queryType });
  };

  React.useEffect(() => {
    console.log("Getting revisions!");
    if (queryType === "ALL_CHANGED") {
      API.getChangedInDateRange(startDate, endDate).then(data =>
        setRevisions(data)
      );
    } else if (queryType === "ONLY_NEW") {
      API.getNewInDateRange(startDate, endDate).then(data =>
        setRevisions(data)
      );
    }
  }, [startDate, endDate, queryType]);

  return (
    <>
      {pageIsBig ? (
        <BigChangeQueryPanel
          startDate={startDate}
          endDate={endDate}
          queryType={queryType}
          revisions={revisions}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          setQueryType={setQueryType}
          setRevisions={setRevisions}
          onChevronClick={() => setPageIsBig(false)}
        />
      ) : (
        <SmallChangeQueryPanel
          startDate={startDate}
          endDate={endDate}
          queryType={queryType}
          revisions={revisions}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          setQueryType={setQueryType}
          setRevisions={setRevisions}
          onChevronClick={() => setPageIsBig(true)}
        />
      )}
    </>
  );
};

export default ChangeAppRoot;
