import React from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronUp } from "@fortawesome/free-solid-svg-icons";

import { TitledBox } from "@pmo-common/react-components";

import DateRangePicker from "components/DateRangePicker.js";
import SelectQueryType from "containers/reports/changes-app/SelectQueryType.js";
import SelectSource from "containers/reports/changes-app/SelectSource";
import DownloadButton from "containers/reports/changes-app/DownloadButton";
import ResultsTable from "containers/reports/changes-app/ResultsTable";

const TallTitledBox = styled(TitledBox)`
  min-height: 52.5rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  position: relative;
`;

const BottomWrapper = styled.div`
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  right: 1rem;
`;

const RightEdgeWrapper = styled.div`
  position: absolute;
  bottom: 0;
  right: 0;
  color: var(--color-stealth);
  cursor: pointer;

  &:hover {
    color: var(--color-data-blue);
  }
`;

const LeftEdgeWrapper = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  color: var(--color-stealth);
  font-weight: bold;
  font-size: 20px;
`;

const BigChangeQueryPanel = ({
  startDate,
  endDate,
  queryType,
  source,
  revisions,
  records,
  setSource,
  setStartDate,
  setEndDate,
  setQueryType,
  revisionsLoading,
  onChevronClick,
  buttonStatus,
  downloadButtonOnClick,
}) => {
  return (
    <TallTitledBox title="Project Change Tracking">
      <div className="columns">
        <div className="column is-6">
          <DateRangePicker
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
          />
        </div>
        <div className="column is-3">
          <SelectQueryType queryType={queryType} setQueryType={setQueryType} />
        </div>
        <div className="column is-3">
          <SelectSource source={source} setSource={setSource} />
        </div>
      </div>
      <ResultsTable revisions={revisions} loading={revisionsLoading} />
      <BottomWrapper>
        <DownloadButton
          status={buttonStatus}
          downloadButtonOnClick={downloadButtonOnClick}
        />
        <LeftEdgeWrapper>Records: {records}</LeftEdgeWrapper>
        <RightEdgeWrapper onClick={onChevronClick}>
          Go to Side-by-Side Diff View &nbsp;
          <FontAwesomeIcon icon={faChevronUp} />
        </RightEdgeWrapper>
      </BottomWrapper>
    </TallTitledBox>
  );
};

export default BigChangeQueryPanel;
