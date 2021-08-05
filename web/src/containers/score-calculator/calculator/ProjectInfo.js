/* eslint-disable no-nested-ternary */
import React from "react";
import styled from "styled-components";
import { TitledBox, EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faPlus,
  faTrashAlt,
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import * as TIP from "./ToolTipText";
import {
  Select,
  InputField,
  InfoField,
} from "../../../components/StyledComponents";
import { PROJECT_TYPE } from "./CostFields";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import IsActiveToggle from "./IsActiveToggle";
import SegmentSectorDivisionMapping from "./resources/segmentSectorDivisionMapping.json";
import SelectProjectModal from "./SelectProjectModal";
import CreateNewProjectModal from "./CreateNewProjectModal";
import DeleteProjectModal from "./DeleteProjectModal";
import { deleteProject, checkIfPAActive, getCRMData, getPMEOData } from "./api";
import { GetIsAdmin } from "../../api";

import API from "../../../utils/api";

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

/**
 * Calls `setValue` with `value` as a parameter, but only when `value` is defined.
 *
 * @param {T | null | undefined} value a possibly undefined value
 * @param {(value: T) => void} cb a conditionally executed callback
 */
function callIfDefined(value, cb) {
  if (value !== null && value !== undefined) {
    cb(value);
  }
}

const ProjectInfo = ({
  project,
  projectName,
  forceCreateNew,
  projectLastEditedTime,
  projectNameOnChange,
  projectOnChange,
  projectType,
  isActive,
  activityButtonLocked,
  setActive,
  setActivityButtonLocked,
  toggleIsActive,
  toggleState,
  paNumber,
  paNumberOnChange,
  opCrmID,
  opCrmIDOnChange,
  onChangeProjectType,
  sector,
  sectorOnChange,
  segment,
  segmentOnChange,
  division,
  divisionOnChange,
  majorProgram,
  majorProgramOnChange,
  businessUnit,
  businessUnitOnChange,
  contractTypeOnChange,
  l3HarrisRoleOnChange,
  projectProposalValueOnChange,
  soleSourceOnChange,
  internationalDomesticCommercialOnChange,
  sectorAutoOnChange,
  searchProjectsModalVisible,
  setSearchProjectsModalVisible,
  initializeNewProject,
  loadProjectByNameAndPAOrCrm,
  newProjectModalVisible,
  setNewProjectModalVisible,
  toggleVisibleModals,
}) => {
  const paValid = !project || paNumber;
  const segments = Object.keys(SegmentSectorDivisionMapping).sort();
  const [searchType, setSearchType] = React.useState("pa_number");
  const [searchTerm, setSearchTerm] = React.useState("");
  const [deleteModalVisible, setDeleteModalVisible] = React.useState(false);
  const [userIsAdmin, setUserIsAdmin] = React.useState(false);

  const [sectors, setSectors] = React.useState(/** @type {string[]} */ ([]));
  const [divisions, setDivisions] = React.useState([]);

  const [_mode, setMode] = React.useState(null);
  const [_warningText, setWarningText] = React.useState("");
  const [ProgramManager, setProgramManager] = React.useState("");
  const [ContractsManager, setContractsManager] = React.useState("");
  const [FinanceManager, setFinanceManager] = React.useState("");
  const [StartDate, setStartDate] = React.useState("");
  const [EndDate, setEndDate] = React.useState("");
  const [ContractValue, setContractValue] = React.useState("");

  const [disabledFields, setDisabledFields] = React.useState({
    segment: false,
    sector: false,
    division: false,
    businessUnit: false,
  });

  React.useEffect(() => {
    if (segment && SegmentSectorDivisionMapping[segment]) {
      if (Object.keys(SegmentSectorDivisionMapping[segment]) !== sectors) {
        setSectors(Object.keys(SegmentSectorDivisionMapping[segment]));
      }
    }
    // eslint-disable-next-line
  }, [segment]);

  React.useEffect(() => {
    if (sector && SegmentSectorDivisionMapping[segment]) {
      if (SegmentSectorDivisionMapping[segment][sector] !== divisions) {
        setDivisions(SegmentSectorDivisionMapping[segment][sector]);
      }
    }
    // eslint-disable-next-line
  }, [sector]);

  React.useEffect(() => {
    axios.get(API.TIERING.v1.GET_MODE).then(resp => {
      setMode(resp.data.mode);
    });
    GetIsAdmin().then(resp => {
      setUserIsAdmin(resp.is_admin);
    });
  }, []);

  React.useEffect(() => {
    checkIfPAActive(paNumber, segment).then(resp => {
      setActivityButtonLocked(resp.is_active_locked);
      if (resp.is_active !== null) {
        setActive(resp.is_active);
      }
    });
  }, [paNumber, segment]);

  React.useEffect(() => {
    axios
      .post(API.SCORE_CALCULATOR.v1.PROGRAM_CONTRACTS_NAME, {
        pa_number: paNumber,
      })
      .then(resp => {
        if (resp.status === 200) {
          setWarningText("");
          callIfDefined(resp.data.ProgramManager, setProgramManager);
          callIfDefined(resp.data.ContractsManager, setContractsManager);
        } else {
          // Case GCH Database is not online
          setWarningText(`Error: ${resp.data}`);
        }
      });

    getPMEOData({ pa_number: paNumber }).then(resp => {
      if (resp.error !== undefined) {
        setWarningText(`Error: ${resp.error.message}`);
      } else {
        setWarningText("");
        callIfDefined(resp.data.FinanceManager, setFinanceManager);
        callIfDefined(resp.data.StartDate, setStartDate);
        callIfDefined(resp.data.EndDate, setEndDate);
        callIfDefined(resp.data.ContractValue, setContractValue);
        callIfDefined(resp.data.segment, value => segmentOnChange({ value }));
        callIfDefined(resp.data.sector, value => sectorOnChange({ value }));
        callIfDefined(resp.data.division, value => divisionOnChange({ value }));
        callIfDefined(resp.data.BusinessUnit, value =>
          businessUnitOnChange({ target: { value } })
        );
        setDisabledFields({
          segment: !!resp.data.segment,
          sector: !!resp.data.sector,
          division: !!resp.data.division,
          businessUnit: !!resp.data.BusinessUnit,
        });
      }
    });
  }, [paNumber]);

  React.useEffect(() => {
    getCRMData(opCrmID, project)
      .then(resp => {
        setWarningText("");
        // Auto populate available fields pulled from CRM

        if (resp.OpportunityName)
          projectNameOnChange(resp.OpportunityName, false);
        if (resp.ContractType) contractTypeOnChange(resp.ContractType);
        if (resp.Sector) sectorAutoOnChange(resp.Sector);
        if (resp.L3HarrisRole) l3HarrisRoleOnChange(resp.L3HarrisRole);
        if (resp.EstimatedValue)
          projectProposalValueOnChange(resp.EstimatedValue);
        if (resp.CompetitionType) soleSourceOnChange(resp.CompetitionType);
        if (resp.BusinessType)
          internationalDomesticCommercialOnChange(resp.BusinessType);
        if (resp.ProgramManager) setProgramManager(resp.ProgramManager);
      })
      .catch(err => {
        setWarningText(`Error: ${err}`);
      });
  }, [opCrmID]);

  return (
    <TitledBox title="Project Identification" style={{ position: "relative" }}>
      {/* Controls to open Modal */}
      <TopRightHoverable>
        <label onClick={() => setNewProjectModalVisible(true)}>
          Create New <FontAwesomeIcon icon={faPlus} />
        </label>{" "}
        |{" "}
        <label onClick={() => setSearchProjectsModalVisible(true)}>
          Search <FontAwesomeIcon icon={faSearch} />
        </label>
      </TopRightHoverable>
      {/* Select Project Modal */}
      <SelectProjectModal
        visible={searchProjectsModalVisible}
        onRowClick={null}
        buttonCancelAction={() => setSearchProjectsModalVisible(false)}
        searchType={searchType}
        setSearchType={type => setSearchType(type)}
        searchTerm={searchTerm}
        setSearchTerm={term => setSearchTerm(term)}
        setProject={projectOnChange}
        projectLastEditedTime={projectLastEditedTime}
        switchToCreateAction={toggleVisibleModals}
      />
      {/* New Project Modal */}
      <CreateNewProjectModal
        visible={newProjectModalVisible}
        buttonCancelAction={() => setNewProjectModalVisible(false)}
        initializeNewProject={initializeNewProject}
        loadProjectByNameAndPAOrCrm={loadProjectByNameAndPAOrCrm}
        switchToSearchAction={toggleVisibleModals}
        projectType={projectType}
        onChangeProjectType={onChangeProjectType}
      />
      {/* Rest of page/original component */}
      <div className="columns is-mobile">
        <div className="column" style={{ position: "relative" }}>
          <InfoField
            title="Project Name"
            hoverText={TIP.projectNameToolTip}
            className={
              project && projectType !== PROJECT_TYPE.PROPOSAL && !projectName
                ? "is-invalid"
                : ""
            }
            value={projectName || ""}
            onChange={e => projectNameOnChange(e.target.value)}
            debounce
            disabled={!(project || forceCreateNew)}
            data-testid="projectinfo_project_name"
          />
          {userIsAdmin ? (
            <DeleteButton
              className="button is-inverted is-danger"
              onClick={() => setDeleteModalVisible(true)}
              disabled={!project}
              tabIndex="-1"
              title={
                project
                  ? projectName
                    ? `Delete ${projectName}`
                    : "Delete Project"
                  : ""
              }
              data-testid="projectinfo_delete_button"
            >
              <FontAwesomeIcon icon={faTrashAlt} /> &nbsp;
            </DeleteButton>
          ) : (
            <></>
          )}
        </div>
        <div className="column is-4">
          <IsActiveToggle
            isActive={isActive}
            toggleIsActive={toggleIsActive}
            project={project}
            toggleState={toggleState}
            forceCreateNew={forceCreateNew}
            disableButton={activityButtonLocked}
            projectType={projectType}
            data-testid="projectinfo_active_toggle"
          />
        </div>
      </div>
      <EqualColumns>
        <>
          <InfoField
            className={
              projectType === PROJECT_TYPE.PROPOSAL || paValid
                ? ""
                : "is-invalid"
            }
            hoverText={TIP.paNumberToolTip}
            placeholder={
              projectType === PROJECT_TYPE.PROPOSAL || paValid
                ? ""
                : "PA is required"
            }
            title="PA Number"
            value={paNumber || ""}
            onChange={paNumberOnChange}
            style={{ "text-transform": "uppercase" }}
            debounce
            disabled={!(project || forceCreateNew)}
            data-testid="projectinfo_pa_number"
          />
          <Select
            isClearable={false}
            title="Segment"
            options={makeSelectOptions(segments)}
            value={{
              label: segment,
              value: segment,
            }}
            onChange={segmentOnChange}
            isDisabled={disabledFields.segment}
            data-testid="projectinfo_segment"
          />
          <Select
            isClearable={false}
            title="Division"
            options={makeSelectOptions(divisions)}
            maxMenuHeight={5000}
            value={{
              label: division,
              value: division,
            }}
            onChange={divisionOnChange}
            isDisabled={disabledFields.division}
            data-testid="projectinfo_division"
          />
          <InputField
            title="Business Unit / Product Line"
            value={businessUnit || ""}
            onChange={businessUnitOnChange}
            disabled={disabledFields.businessUnit}
            debounce
            data-testid="projectinfo_business_unit"
          />
          <InputField
            title="Contracts Manager"
            value={ContractsManager || "Not Specified"}
            onChange={setContractsManager}
            debounce
            readOnly
            disabled
            data-testid="projectinfo_contracts_manager"
          />
          <InputField
            title={
              projectType === PROJECT_TYPE.PROPOSAL
                ? "BD Manager"
                : "Program Manager"
            }
            value={ProgramManager || "Not Specified"}
            onChange={setProgramManager}
            debounce
            readOnly
            disabled
            data-testid="projectinfo_program_manager"
          />
          <InputField
            title="Finance Manager"
            value={FinanceManager || "Not Specified"}
            onChange={setFinanceManager}
            debounce
            readOnly
            disabled
            data-testid="projectinfo_finance_manager"
          />
        </>
        <>
          <InfoField
            title="Opportunity / CRM ID"
            hoverText={TIP.opportunityCRMToolTip}
            value={opCrmID || ""}
            onChange={opCrmIDOnChange}
            disabled={!(project || forceCreateNew)}
            data-testid="projectinfo_crm_id"
          />
          <Select
            isClearable={false}
            title="Sector"
            options={makeSelectOptions(sectors)}
            value={{
              label: sector,
              value: sector,
            }}
            onChange={sectorOnChange}
            isDisabled={disabledFields.sector}
            data-testid="projectinfo_sector"
          />
          <InfoField
            title="Major Program"
            hoverText={TIP.majorProgramToolTip}
            value={majorProgram || ""}
            onChange={majorProgramOnChange}
            disabled={!(project || forceCreateNew)}
            data-testid="projectinfo_major_program"
          />
          <InfoField
            title="Contract Value"
            hoverText={TIP.contractValueToolTip}
            value={ContractValue || "Not Specified"}
            onChange={setContractValue}
            debounce
            readOnly
            disabled
            data-testid="projectinfo_contract_value"
          />
          <InfoField
            title="Start Date"
            hoverText={TIP.startDateToolTip}
            value={StartDate || "Not Specified"}
            onChange={setStartDate}
            debounce
            readOnly
            disabled
            data-testid="projectinfo_start_date"
          />
          <InfoField
            title="End Date"
            hoverText={TIP.endDateToolTip}
            value={EndDate || "Not Specified"}
            onChange={setEndDate}
            debounce
            readOnly
            disabled
            data-testid="projectinfo_end_date"
          />
        </>
      </EqualColumns>
      <div data-testid="projectinfo_project_type">
        <Select
          isClearable={false}
          title="Project Type"
          value={
            projectType === PROJECT_TYPE.PROGRAM
              ? { label: "Program", value: PROJECT_TYPE.PROGRAM }
              : projectType === PROJECT_TYPE.IRAD
              ? { label: "IR&D", value: PROJECT_TYPE.IRAD }
              : { label: "Proposal", value: PROJECT_TYPE.PROPOSAL }
          }
          onChange={onChangeProjectType}
          options={[
            { label: "Program", value: PROJECT_TYPE.PROGRAM },
            { label: "IR&D", value: PROJECT_TYPE.IRAD },
            { label: "Proposal", value: PROJECT_TYPE.PROPOSAL },
          ]}
          isDisabled={!(project || forceCreateNew)}
        />
      </div>
      <DeleteProjectModal
        projectName={projectName || ""}
        visible={deleteModalVisible}
        deleteProject={() => {
          deleteProject(project)
            .then(() => projectOnChange(null))
            .then(() => setDeleteModalVisible(false));
        }}
        buttonCancelAction={() => setDeleteModalVisible(false)}
      />
    </TitledBox>
  );
};

export default ProjectInfo;
