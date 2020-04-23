import React from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import {
  TitledBox,
  Columns,
  Column,
  EqualColumns,
} from "@pmo-common/react-components";

import DateRangePicker from "../../../components/DateRangePicker";
import SelectQueryType from "./SelectQueryType";
import DownloadButton from "./DownloadButton";
import { BUTTON_STATE } from "../../../components/Button";
import Calculator from "../../score-calculator/calculator/Calculator";

const ShortTitledBox = styled(TitledBox)`
  height: 20rem;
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

const SmallChangeQueryPanel = ({
  startDate,
  endDate,
  queryType,
  revisions,
  setStartDate,
  setEndDate,
  setQueryType,
  onChevronClick,
}) => {
  const [buttonStatus, setButtonStatus] = React.useState(BUTTON_STATE.STANDBY);

  return (
    <>
      <ShortTitledBox title="Project Change Tracking">
        <Columns>
          <Column style={{ flexGrow: 0, minWidth: "33rem" }}>
            <DateRangePicker
              startDate={startDate}
              setStartDate={setStartDate}
              endDate={endDate}
              setEndDate={setEndDate}
            />
          </Column>
          <Column>
            <SelectQueryType
              queryType={queryType}
              setQueryType={setQueryType}
            />
          </Column>
        </Columns>

        <BottomWrapper>
          <DownloadButton status={buttonStatus} />
          <RightEdgeWrapper onClick={onChevronClick}>
            Go to Table View &nbsp;
            <FontAwesomeIcon icon={faChevronDown} />
          </RightEdgeWrapper>
        </BottomWrapper>
      </ShortTitledBox>

      <div class="columns is-mobile">
        <div class="column is-6">
          <Calculator />
        </div>
        <div class="column is-6">
          <Calculator />
        </div>
      </div>
    </>
  );
};

export default SmallChangeQueryPanel;
