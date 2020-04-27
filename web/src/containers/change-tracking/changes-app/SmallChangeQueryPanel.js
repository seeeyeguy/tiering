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
import DiffControls from "./DiffControls";
import DiffView from "./DiffView";
import * as API from "./api";
import { BUTTON_STATE } from "../../../components/Button";
import { Select } from "../../../components/StyledComponents";

const ShortTitledBox = styled(TitledBox)`
  height: 22.5rem;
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

const EMPTY_PROJECT = {
  proj_description: null,
  sector: "Electronic Warfare",
  segment: "SAS",
  project_type: "Pgm",
  irad_current_fy_cost: null,
  annual_revenue_in_millions: null,
  annual_oi_annual_gross_margin_in_millions: null,
  opportunity_id: null,
  pa_number: null,
  division: "Mission Solutions",
  mp: null,
  contract_type: null,
  customer: null,
  dependency: null,
  mr: null,
  schedule: null,
  strategic: null,
  sub_k_sc: null,
  technical: null,
  proposed_tier: null,
  proposed_tier_justification: null,
  override_tier: null,
  impact: null,
  risk: null,
  calculated_tier: null,
  final_tier: null,
  last_edited_by: null,
  last_edited_at: null,
  is_active: false,
  buttonSave: BUTTON_STATE.STANDBY,
  buttonIsActive: BUTTON_STATE.STANDBY,
};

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

  // Variables for diff control
  const [selectedProgram, setSelectedProgram] = React.useState(null);
  const [leftRevision, setLeftRevision] = React.useState(null);
  const [rightRevision, setRightRevision] = React.useState(null);

  const [leftRevisionView, setLeftRevisionView] = React.useState(EMPTY_PROJECT);
  const [rightRevisionView, setRightRevisionView] = React.useState(
    EMPTY_PROJECT
  );
  const [diffs, setDiffs] = React.useState([]);

  React.useEffect(() => {
    if (Object.keys(revisions).length > 0 && revisions.constructor === Object) {
      const programs = Object.keys(revisions);
      if (!programs.includes(selectedProgram)) {
        setSelectedProgram(programs[0]);
      }
    }
  }, [revisions]);

  React.useEffect(() => {
    if (
      selectedProgram &&
      Object.keys(revisions).length > 0 &&
      revisions.constructor === Object
    ) {
      const validIDs = revisions[selectedProgram].map(obj => obj.id);

      if (
        !leftRevision ||
        (leftRevision && !validIDs.includes(leftRevision.id))
      ) {
        const newRevision =
          revisions[selectedProgram].length > 1
            ? revisions[selectedProgram][1]
            : revisions[selectedProgram][0];
        setLeftRevision(newRevision);
      }

      if (
        !rightRevision ||
        (rightRevision && !validIDs.includes(rightRevision.id))
      ) {
        setRightRevision(revisions[selectedProgram][0]);
      }
    }
  }, [selectedProgram]);

  React.useEffect(() => {
    if (leftRevision) {
      API.loadProjectDataByVersion(leftRevision.id).then(data =>
        setLeftRevisionView(data)
      );
    } else setLeftRevisionView(EMPTY_PROJECT);

    if (rightRevision) {
      API.loadProjectDataByVersion(rightRevision.id).then(data =>
        setRightRevisionView(data)
      );
    } else setRightRevisionView(EMPTY_PROJECT);

    if (leftRevision && rightRevision) {
      API.getDiffByIDs(leftRevision.id, rightRevision.id).then(data => {
        data ? setDiffs(data["diff_keys"]) : setDiffs([]);
      });
    }
  }, [leftRevision, rightRevision]);

  console.log(revisions);
  if (selectedProgram) console.log(revisions[selectedProgram]);

  const programs =
    Object.keys(revisions).length === 0 && revisions.constructor === Object
      ? []
      : Object.keys(revisions);

  return (
    <>
      <ShortTitledBox title="Project Change Tracking">
        {/* Query Controls */}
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
        {/* Diff View Controls */}
        <DiffControls
          programs={programs}
          selectedProgram={selectedProgram}
          setSelectedProgram={setSelectedProgram}
          revisions={selectedProgram ? revisions[selectedProgram] : []}
          leftRevision={leftRevision}
          setLeftRevision={setLeftRevision}
          rightRevision={rightRevision}
          setRightRevision={setRightRevision}
        />
        <BottomWrapper>
          <DownloadButton status={buttonStatus} />
          <RightEdgeWrapper onClick={onChevronClick}>
            Go to Table View &nbsp;
            <FontAwesomeIcon icon={faChevronDown} />
          </RightEdgeWrapper>
        </BottomWrapper>
      </ShortTitledBox>

      {/* Warning message when diffing vs self */}
      {leftRevision && rightRevision && leftRevision.id === rightRevision.id ? (
        <div
          className="has-text-centered"
          style={{
            backgroundColor: "var(--color-warning)",
            padding: "0.2em",
            marginBottom: "1em",
          }}
        >
          <label className="label is-centered subtitle is-3">
            Warning: Left Revision and Right Revision are the same revision
          </label>
        </div>
      ) : (
        <></>
      )}

      {/* Diff View */}
      <div class="columns is-mobile">
        <div class="column is-6">
          <DiffView state={leftRevisionView} />
        </div>
        <div class="column is-6">
          <DiffView state={rightRevisionView} diffs={diffs} />
        </div>
      </div>
    </>
  );
};

export default SmallChangeQueryPanel;
