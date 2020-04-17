import React from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronUp } from "@fortawesome/free-solid-svg-icons";

import { TitledBox, Columns, Column } from "@pmo-common/react-components";

import DateRangePicker from "../../../components/DateRangePicker";
import SelectQueryType from "./SelectQueryType";

const TallTitledBox = styled(TitledBox)`
  min-height: 40rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  position: relative;
`;

const SwitchViewButton = styled.div`
  position: absolute;
  bottom: 1rem;
  right: 1rem;
  color: var(--color-stealth);

  &:hover {
    color: var(--color-data-blue);
  }
`;

const BigChangeQueryPanel = ({
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  revisions,
  setRevisions,
  onChevronClick,
}) => {
  return (
    <TallTitledBox title="Project Change Tracking">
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
          <SelectQueryType />
        </Column>
      </Columns>
      <textarea
        className="textarea"
        value={JSON.stringify(revisions)}
        style={{ width: "100%" }}
        readonly
      />
      <SwitchViewButton>
        <FontAwesomeIcon icon={faChevronUp} onClick={onChevronClick} />
      </SwitchViewButton>
    </TallTitledBox>
  );
};

export default BigChangeQueryPanel;
