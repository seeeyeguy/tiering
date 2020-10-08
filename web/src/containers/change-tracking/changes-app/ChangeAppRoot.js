import React, { useState } from "react";
import moment from "moment";

import BigChangeQueryPanel from "./BigChangeQueryPanel";
import SmallChangeQueryPanel from "./SmallChangeQueryPanel";
import { useChangeQuery } from "./context";
import { BUTTON_STATE } from "../../../components/Button";
import * as API from "./api";

const sleep = ms => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

const ChangeAppRoot = ({ mode }) => {
  const [pageIsBig, setPageIsBig] = useState(
    mode ? (mode === "table-view" ? true : false) : true
  );

  const [state, setState] = useChangeQuery();
  const { startDate, endDate, queryType, source, revisions, records } = state;
  const [revisionsLoading, setRevisionsLoading] = useState(true);
  const [buttonStatus, setButtonStatus] = React.useState(BUTTON_STATE.STANDBY);

  const setStartDate = date => {
    date.setHours(0);
    date.setMinutes(0);
    date.setSeconds(0);
    setState({ ...state, startDate: date });
  };
  const setEndDate = date => {
    date.setHours(23);
    date.setMinutes(59);
    date.setSeconds(59);
    setState({ ...state, endDate: date });
  };

  const setRevisions = revisions => {
    console.log(
      `Setting revisions! Got ${Object.keys(revisions).length} results!`
    );
    setState({ ...state, revisions: revisions });
  };

  const setRecords = records => {
    console.log(
       `Setting number of records! Got ${records} records!`
    );
    setState({ ...state, records: records });
  };

  const setQueryType = queryType => {
    console.log("Setting query type!");
    setState({ ...state, queryType: queryType });
  };

  const setSource = source => {
    console.log("Setting source!");
    setState({ ...state, source: source });
  };

  React.useEffect(() => {
    console.log("Getting revisions!");

    setRevisionsLoading(true);
    if (queryType === "ALL_CHANGED") {
      API.getChangedInDateRange(startDate, endDate, source).then(async data => {
        await setRevisions(data);
        setRevisionsLoading(false);
      });
    } else if (queryType === "ONLY_NEW") {
      API.getNewInDateRange(startDate, endDate, source).then(async data => {
        await setRevisions(data);
        setRevisionsLoading(false);
      });
    }
  }, [startDate, endDate, queryType, source]);

  React.useEffect(() => {
    console.log("Setting the number of records!");
    //const length_list = Object.keys(revisions).map(function(key) {
    //  return revisions[key].length;
    //})
    //const records = length_list.reduce(function (acc, length) {
    //  return acc + length;
    //}, 0);
    const records = Object.keys(revisions).map(function(key) {
      return revisions[key].length
    }).reduce(function (acc, length) {return acc + length;}, 0);
    //let records = 0;
    //for(const [project, revs] of Object.entries(revisions)){
    //  records += revs.length;
    //}
    setRecords(records);
  }, [revisions]);

  const downloadButtonOnClick = async () => {
    setButtonStatus(BUTTON_STATE.PROCESSING);
    await API.getQueryExport(
      startDate,
      endDate,
      queryType === "ONLY_NEW",
      source
    );
    setButtonStatus(BUTTON_STATE.DOWNLOAD_COMPLETE);
    await sleep(2000);
    setButtonStatus(BUTTON_STATE.STANDBY);
  };

  return (
    <>
      {pageIsBig ? (
        <BigChangeQueryPanel
          startDate={startDate}
          endDate={endDate}
          queryType={queryType}
          source={source}
          revisions={revisions}
          records={records}
          setSource={setSource}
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
          downloadButtonOnClick={downloadButtonOnClick}
        />
      ) : (
        <SmallChangeQueryPanel
          startDate={startDate}
          endDate={endDate}
          queryType={queryType}
          source={source}
          revisions={revisions}
          setSource={setSource}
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
          buttonStatus={buttonStatus}
          downloadButtonOnClick={downloadButtonOnClick}
        />
      )}
    </>
  );
};

export default ChangeAppRoot;
