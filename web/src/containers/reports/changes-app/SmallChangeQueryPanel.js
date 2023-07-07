import React from "react";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { TitledBox } from "@pmo-common/react-components";

import DateRangePicker from "components/DateRangePicker.js";
import SelectQueryType from "containers/reports/changes-app/SelectQueryType.js";
import SelectSource from "containers/reports/changes-app/SelectSource";
import DownloadButton from "containers/reports/changes-app/DownloadButton";
import DiffControls from "containers/reports/changes-app/DiffControls.js";
import DiffView from "containers/reports/changes-app/DiffView";
import * as API from "containers/reports/utils/api.js";

const ShortTitledBox = styled(TitledBox)`
  height: 25rem;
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
};

const SmallChangeQueryPanel = ({
  startDate,
  endDate,
  queryType,
  source,
  revisions,
  setSource,
  setStartDate,
  setEndDate,
  setQueryType,
  onChevronClick,
  buttonStatus,
  downloadButtonOnClick,
}) => {
  // Variables for diff control
  const [selectedProgram, setSelectedProgram] = React.useState(null);
  const [leftRevision, setLeftRevision] = React.useState(null);
  const [rightRevision, setRightRevision] = React.useState(null);

  const [leftRevisionView, setLeftRevisionView] = React.useState(EMPTY_PROJECT);
  const [rightRevisionView, setRightRevisionView] = React.useState(EMPTY_PROJECT);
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
      const validIDs =
        revisions.constructor === Object
          ? revisions[selectedProgram].map(obj => obj.version_id)
          : [];

      if (
        !leftRevision ||
        (leftRevision && !validIDs.includes(leftRevision.version_id))
      ) {
        const newRevision =
          revisions[selectedProgram].length > 1
            ? revisions[selectedProgram][1]
            : revisions[selectedProgram][0];
        setLeftRevision(newRevision);
      }

      if (
        !rightRevision ||
        (rightRevision && !validIDs.includes(rightRevision.version_id))
      ) {
        setRightRevision(revisions[selectedProgram][0]);
      }
    }
  }, [selectedProgram]);

  React.useEffect(() => {
    if (leftRevision) {
      API.loadProjectDataByVersion(leftRevision.version_id).then(data =>
        setLeftRevisionView(data)
      );
    } else setLeftRevisionView(EMPTY_PROJECT);

    if (rightRevision) {
      API.loadProjectDataByVersion(rightRevision.version_id).then(data =>
        setRightRevisionView(data)
      );
    } else setRightRevisionView(EMPTY_PROJECT);

    if (leftRevision && rightRevision) {
      API.getDiffByIDs(leftRevision.version_id, rightRevision.version_id).then(data => {
        data ? setDiffs(data.diff_keys) : setDiffs([]);
      });
    }
  }, [leftRevision, rightRevision]);

  console.log(revisions);
  if (selectedProgram) console.log(revisions[selectedProgram]);

  const programs =
    revisions.constructor === Object
      ? Object.keys(revisions).length === 0 && revisions.constructor === Object
        ? []
        : Object.keys(revisions)
      : [];

  return (
    <>
      <ShortTitledBox title="Project Change Tracking">
        {/* Query Controls */}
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
          <DownloadButton
            status={buttonStatus}
            downloadButtonOnClick={downloadButtonOnClick}
          />
          <RightEdgeWrapper onClick={onChevronClick}>
            Go to Table View &nbsp;
            <FontAwesomeIcon icon={faChevronDown} />
          </RightEdgeWrapper>
        </BottomWrapper>
      </ShortTitledBox>

      {/* Warning message when diffing vs self */}
      {leftRevision &&
      rightRevision &&
      leftRevision.version_id === rightRevision.version_id ? (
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
      <div className="columns is-mobile">
        <div className="column is-6">
          <DiffView state={leftRevisionView} />
        </div>
        <div className="column is-6">
          <DiffView state={rightRevisionView} diffs={diffs} />
        </div>
      </div>
    </>
  );
};

export default SmallChangeQueryPanel;
