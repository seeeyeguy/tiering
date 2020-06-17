import React from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronUp } from "@fortawesome/free-solid-svg-icons";

import { TitledBox } from "@pmo-common/react-components";

import DateRangePicker from "../../../components/DateRangePicker";
import SelectQueryType from "./SelectQueryType";
import SelectSourceType from "./Source";
import DownloadButton from "./DownloadButton";
import ResultsTable from "./ResultsTable";
import { BUTTON_STATE } from "../../../components/Button";

const TallTitledBox = styled(TitledBox)`
  min-height: 50rem;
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

const BigChangeQueryPanel = ({
  startDate,
  endDate,
  queryType,
  revisions,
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
          <SelectSourceType queryType={queryType} setQueryType={setQueryType} />
        </div>
      </div>
      <ResultsTable revisions={revisions} loading={revisionsLoading} />
      <BottomWrapper>
        <DownloadButton
          status={buttonStatus}
          downloadButtonOnClick={downloadButtonOnClick}
        />
        <RightEdgeWrapper onClick={onChevronClick}>
          Go to Side-by-Side Diff View &nbsp;
          <FontAwesomeIcon icon={faChevronUp} />
        </RightEdgeWrapper>
      </BottomWrapper>
    </TallTitledBox>
  );
};

export default BigChangeQueryPanel;
