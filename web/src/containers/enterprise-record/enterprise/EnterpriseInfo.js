/* eslint-disable no-nested-ternary */
import React from "react";
import styled from "styled-components";
import { TitledBox, EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faPlus, faTrashAlt } from "@fortawesome/free-solid-svg-icons";
import * as TIP from "containers/score-calculator/calculator/ToolTipText";
import { Select, InfoField } from "components/StyledComponents";
import { makeSelectOptions } from "utils/fieldHelpers";
import EnterpriseActiveToggle from "containers/enterprise-record/enterprise/EnterpriseActiveToggle";
import SegmentSectorDivisionMapping from "containers/score-calculator/calculator/resources/segmentSectorDivisionMapping.json";
import SelectEnterpriseModal from "containers/enterprise-record/enterprise/SelectEnterpriseModal";
import CreateNewEnterpriseModal from "containers/enterprise-record/enterprise/CreateNewEnterpriseModal";

const DeleteButton = styled.button`
  position: absolute !important;
  right: 0.75em !important;
  top: 2.75em !important;
  width: fit-content;
  border: none !important;
  background-color: transparent !important;
  &:disabled {
    color: var(--color-light-grey-darker) !important;
  }
`;

const TopRightHoverable = styled.div`
  position: absolute;
  top: 1rem;
  right: 1.5rem;
  color: var(--color-stealth);
  font-weight: bold;
  label {
    color: var(--color-stealth-lighter);
    font-weight: bold;
    white-space: nowrap;

    &:hover {
      color: var(--color-data-blue);
    }
  }
`;

const segmentOptions = makeSelectOptions(
  Object.keys(SegmentSectorDivisionMapping).sort()
);

const EnterpriseInfo = ({
  etrId,
  etrName,
  forceCreateNew,
  initializeNewEtr,
  loadExistingEtr,
  etrLastEditedTime,
  etrOnChange,
  etrIsActive,
  setEtrIsActive,
  etrNumber,
  division,
  sector,
  segment,
  searchEtrModalVisible,
  setSearchEtrModalVisible,
  newEtrModalVisible,
  setNewEtrModalVisible,
  toggleVisibleModals,
  userIsAdmin,
  showSaveReminder,
  setShowSaveReminder,
  onEtrFieldChange,
}) => {
  const [sectors, setSectors] = React.useState(/** @type {string[]} */ ([]));
  const [divisions, setDivisions] = React.useState([]);

  React.useEffect(() => {
    if (segment && SegmentSectorDivisionMapping[segment]) {
      if (Object.keys(SegmentSectorDivisionMapping[segment]) !== sectors) {
        setSectors(Object.keys(SegmentSectorDivisionMapping[segment]));
      }
    }
  }, [segment]);

  React.useEffect(() => {
    if (sector && SegmentSectorDivisionMapping[segment]) {
      if (SegmentSectorDivisionMapping[segment][sector] !== divisions) {
        setDivisions(SegmentSectorDivisionMapping[segment][sector]);
      }
    }
  }, [sector, segment]);

  return (
    <TitledBox
      title="Enterprise Record Identification"
      style={{ position: "relative" }}
    >
      {/* Controls to open Modal */}
      <TopRightHoverable>
        <label id="projectinfo_create_new" onClick={() => setNewEtrModalVisible(true)}>
          Create New <FontAwesomeIcon icon={faPlus} />
        </label>{" "}
        |{" "}
        <label id="projectinfo_search" onClick={() => setSearchEtrModalVisible(true)}>
          Search <FontAwesomeIcon icon={faSearch} />
        </label>
      </TopRightHoverable>
      {/* Select Enterprise Record Modal */}
      <SelectEnterpriseModal
        id="projectinfo_select_modal"
        visible={searchEtrModalVisible}
        onRowClick={null}
        buttonCancelAction={() => setSearchEtrModalVisible(false)}
        setEnterpriseRecord={etrOnChange}
        etrLastEditedTime={etrLastEditedTime}
        switchToCreateAction={toggleVisibleModals}
      />
      {/* New Enterprise Record Modal */}
      <CreateNewEnterpriseModal
        id="projectinfo_create_modal"
        recordEtrName={etrName}
        etrNameSaveSuccess={true}
        visible={newEtrModalVisible}
        buttonCancelAction={() => setNewEtrModalVisible(false)}
        initializeNewEtr={initializeNewEtr}
        loadExistingEtr={loadExistingEtr}
        switchToSearchAction={toggleVisibleModals}
      />
      {/* Rest of page/original component */}
      <div className="columns is-mobile">
        <div className="column" style={{ position: "relative" }}>
          <InfoField
            id="projectinfo_project_name"
            title="Enterprise Name"
            hoverText={TIP.projectNameToolTip}
            className={etrId && !etrName ? "is-invalid" : ""}
            value={etrName || ""}
            onChange={onEtrFieldChange("etr_name")}
            debounce
            disabled={!(etrId || forceCreateNew || userIsAdmin || etrIsActive)}
            data-testid="projectinfo_project_name"
          />
        </div>
        <div className="column is-4">
          <EnterpriseActiveToggle
            etrIsActive={etrIsActive}
            setEtrIsActive={setEtrIsActive}
            etrName={etrName}
            userIsAdmin={userIsAdmin}
            showSaveReminder={showSaveReminder}
            setShowSaveReminder={setShowSaveReminder}
          />
        </div>
      </div>
      <InfoField
        id="enterpriseinfo_etr_number"
        hoverText={TIP.paNumberToolTip}
        placeholder={etrNumber ?? "Generated on save"}
        title="Enterprise ID"
        value={etrNumber || ""}
        onChange={onEtrFieldChange("etr_number")}
        style={{ textTransform: "uppercase" }}
        debounce
        disabled={true}
        data-testid="enterpriseinfo_etr_number"
      />
      <Select
        id="projectinfo_segment"
        className={segment ? "" : "is-invalid"}
        isClearable={false}
        title="Segment"
        options={segmentOptions}
        value={{
          label: segment,
          value: segment,
        }}
        onChange={onEtrFieldChange("etr_segment")}
        isDisabled={!userIsAdmin || !etrIsActive}
        data-testid="projectinfo_segment"
      />
      <Select
        id="projectinfo_sector"
        className={sector ? "" : "is-invalid"}
        isClearable={false}
        title="Sector"
        options={makeSelectOptions(sectors)}
        value={{
          label: sector,
          value: sector,
        }}
        onChange={onEtrFieldChange("etr_sector")}
        isDisabled={!userIsAdmin || !etrIsActive}
        data-testid="projectinfo_sector"
      />
      <Select
        id="projectinfo_division"
        className={division ? "" : "is-invalid"}
        isClearable={false}
        title="Division"
        options={makeSelectOptions(divisions)}
        maxMenuHeight={5000}
        value={{
          label: division,
          value: division,
        }}
        onChange={onEtrFieldChange("etr_division")}
        isDisabled={!userIsAdmin || !etrIsActive}
        data-testid="projectinfo_division"
      />
    </TitledBox>
  );
};

export default EnterpriseInfo;
