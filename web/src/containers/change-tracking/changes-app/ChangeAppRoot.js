import React, { useState } from "react";
import moment from "moment";

import BigChangeQueryPanel from "./BigChangeQueryPanel";
import SmallChangeQueryPanel from "./SmallChangeQueryPanel";
import { useChangeQuery } from "./context";
import * as API from "./api";

const ChangeAppRoot = () => {
  const [pageIsBig, setPageIsBig] = useState(true);

const ChangeAppRoot = ({ mode }) => {
  const [pageIsBig, setPageIsBig] = useState(
    mode ? (mode === "table-view" ? true : false) : true
  );

  const [state, setState] = useChangeQuery();
  const { startDate, endDate, queryType, revisions } = state;
  const [revisionsLoading, setRevisionsLoading] = useState(true);

  const setStartDate = date => {
    console.log("Setting start date!");
    date.setHours(0);
    date.setMinutes(0);
    date.setSeconds(0);
    setState({ ...state, startDate: date });
  };
  const setEndDate = date => {
    console.log("Setting end date!");
    date.setHours(23);
    date.setMinutes(59);
    date.setSeconds(59);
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
    setRevisionsLoading(true);
    if (queryType === "ALL_CHANGED") {
      API.getChangedInDateRange(startDate, endDate).then(async data => {
        await setRevisions(data);
        setRevisionsLoading(false);
      });
    } else if (queryType === "ONLY_NEW") {
      API.getNewInDateRange(startDate, endDate).then(async data => {
        await setRevisions(data);
        setRevisionsLoading(false);
      });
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
          revisionsLoading={revisionsLoading}
          onChevronClick={() => {
            // eslint-disable-next-line no-restricted-globals
            history.pushState(
              { mode: "diff-view" },
              "Tiering",
              `/change-tracking/diff-view`
            );
            setPageIsBig(false);
          }}
          buttonStatus={buttonStatus}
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
          revisionsLoading={revisionsLoading}
          onChevronClick={() => {
            // eslint-disable-next-line no-restricted-globals
            history.pushState(
              { mode: "table-view" },
              "Tiering",
              `/change-tracking/table-view`
            );
            setPageIsBig(true);
          }}
        />
      )}
    </>
  );
};

export default ChangeAppRoot;
