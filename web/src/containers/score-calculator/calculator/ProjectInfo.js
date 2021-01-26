import React from "react";
import styled from "styled-components";
import { TitledBox, EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faPlus,
  faTrashAlt
} from "@fortawesome/free-solid-svg-icons";
import * as TIP from "./ToolTipText";
import {
  Select,
  InputField,
  InfoField
} from "../../../components/StyledComponents";
import Button from "../../../components/Button";
import { PROJECT_TYPE } from "./CostFields";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import IsActiveToggle from "./IsActiveToggle";
import SegmentSectorDivisionMapping from "./resources/segmentSectorDivisionMapping.json";
import SelectProjectModal from "./SelectProjectModal";
import CreateNewProjectModal from "./CreateNewProjectModal";
import DeleteProjectModal from "./DeleteProjectModal";
import { deleteProject, checkIfPAActive } from "./api";
import { GetIsAdmin } from "../../api";

import axios from "axios";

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

const ProjectInfo = ({
  project,
  projects,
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
  primeVsSubOnChange,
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
  toggleVisibleModals
}) => {
  const paValid = !project || paNumber;
  const segments = Object.keys(SegmentSectorDivisionMapping).sort();
  const [searchType, setSearchType] = React.useState("pa_number");
  const [searchTerm, setSearchTerm] = React.useState("");
  const [deleteModalVisible, setDeleteModalVisible] = React.useState(false);
  const [userIsAdmin, setUserIsAdmin] = React.useState(false);

  const [sectors, setSectors] = React.useState([]);
  const [divisions, setDivisions] = React.useState([]);

  const [mode, setMode] = React.useState(null);
  const [warningText, setWarningText] = React.useState("");
  const [ProgramManager, setProgramManager] = React.useState("");
  const [ContractsManager, setContractsManager] = React.useState("");
  const [FinanceManager, setFinanceManager] = React.useState("");
  const [StartDate, setStartDate] = React.useState("");
  const [EndDate, setEndDate] = React.useState("");
  const [ContractValue, setContractValue] = React.useState("");
  const [BusinessUnit, setBusinessUnit] = React.useState("");

  React.useEffect(() => {
    if (
      segment &&
      Object.keys(SegmentSectorDivisionMapping[segment]) !== sectors
    ) {
      setSectors(Object.keys(SegmentSectorDivisionMapping[segment]));
    }
    // eslint-disable-next-line
  }, [segment]);

  React.useEffect(() => {
    if (sector && SegmentSectorDivisionMapping[segment][sector] !== divisions) {
      setDivisions(SegmentSectorDivisionMapping[segment][sector]);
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
        pa_number: paNumber
      })
      .then(resp => {
        if (resp.status === 200) {
          setWarningText("");
          setProgramManager(resp.data.ProgramManager);
          setContractsManager(resp.data.ContractsManager);
        } else {
          // Case GCH Database is not online
          setWarningText(`Error: ${resp.data}`);
        }
      });
    axios
      .post(API.SCORE_CALCULATOR.v1.PMEO_DATA, {
        pa_number: paNumber
      })
      .then(resp => {
        if (resp.status === 200) {
          setWarningText("");
          setFinanceManager(resp.data.FinanceManager);
          setBusinessUnit(resp.data.BusinessUnit);
          setStartDate(resp.data.StartDate);
          setEndDate(resp.data.EndDate);
          setContractValue(resp.data.ContractValue);
        } else {
          // Case PMEO Database is not online
          setWarningText(`Error: ${resp.data}`);
        }
      });
  }, [paNumber]);

  React.useEffect(() => {
    axios
      .post(API.SCORE_CALCULATOR.v1.CRM_DATA, {
        crm_id: opCrmID
      })
      .then(resp => {
        if (resp.status === 200) {
          setWarningText("");

          //Auto populate available fields pulled from CRM
          if (resp.data.OpportunityName)
            projectNameOnChange(resp.data.OpportunityName);
          if (resp.data.ContractType)
            contractTypeOnChange(resp.data.ContractType);
          if (resp.data.Sector)
            sectorAutoOnChange(resp.data.Sector);
          if (resp.data.PrimeVsSub)
            primeVsSubOnChange(resp.data.PrimeVsSub);
          if (resp.data.EstimatedValue)
            projectProposalValueOnChange(resp.data.EstimatedValue);
          if (resp.data.CompetitionType)
            soleSourceOnChange(resp.data.CompetitionType)
          if (resp.data.BusinessType)
            internationalDomesticCommercialOnChange(resp.data.BusinessType);

        } else {
          setWarningText(`Error: ${resp.data}`);
        }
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
            className={project && projectType !== PROJECT_TYPE.PROPOSAL && !projectName ? "is-invalid" : ""}
            value={projectName || ""}
            onChange={e => projectNameOnChange(e.target.value)}
            debounce={true}
            disabled={!(project || forceCreateNew)}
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
            >
              <FontAwesomeIcon icon={faTrashAlt} /> &nbsp;
            </DeleteButton>
          ) : (
              <></>
            )}
        </div>
        <div className="column is-4">
          {projectType === "Proposal" ? (
            <IsActiveToggle
              isActive={true}
              toggleIsActive={false}
              project={project}
              toggleState={toggleState}
              forceCreateNew={forceCreateNew}
              disableButton={true}
              projectType={projectType}
            />
          ) : (
              <IsActiveToggle
                isActive={isActive}
                toggleIsActive={toggleIsActive}
                project={project}
                toggleState={toggleState}
                forceCreateNew={forceCreateNew}
                disableButton={activityButtonLocked}
                projectType={projectType}
              />
            )}
        </div>
      </div>
      <EqualColumns>
        <>
          <InfoField
            className={(projectType === PROJECT_TYPE.PROPOSAL || paValid) ? "" : "is-invalid"}
            hoverText={TIP.paNumberToolTip}
            placeholder={(projectType === PROJECT_TYPE.PROPOSAL || paValid) ? "" : "PA is required"}
            title="PA Number"
            value={paNumber || ""}
            onChange={paNumberOnChange}
            style={{ "text-transform": "uppercase" }}
            debounce={true}
            disabled={!(project || forceCreateNew)}
          />
          <Select
            isClearable={false}
            title="Segment"
            className={segments.includes(segment) ? "" : "is-invalid"}
            options={makeSelectOptions(segments)}
            value={{
              label: segment,
              value: segment
            }}
            onChange={segmentOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <Select
            isClearable={false}
            title="Division"
            options={makeSelectOptions(divisions)}
            className={
              divisions && divisions.includes(division) ? "" : "is-invalid"
            }
            maxMenuHeight={5000}
            value={
              division
                ? {
                  label: division,
                  value: division
                }
                : {
                  label: "Defensive Solutions",
                  value: "Defensive Solutions"
                }
            }
            onChange={divisionOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <InputField
            title="Business Unit / Product Line"
            value={businessUnit || BusinessUnit}
            onChange={businessUnitOnChange}
            disabled={!(project || forceCreateNew)}
            debounce={true}
          />
          <InputField
            title="Contracts Manager"
            value={ContractsManager || "Not Specified"}
            onChange={setContractsManager}
            debounce={true}
            readOnly
            disabled
          />
          <InputField
            title="Program Manager"
            value={ProgramManager || "Not Specified"}
            onChange={setProgramManager}
            debounce={true}
            readOnly
            disabled
          />
          <InputField
            title="Finance Manager"
            value={FinanceManager || "Not Specified"}
            onChange={setFinanceManager}
            debounce={true}
            readOnly
            disabled
          />
        </>
        <>
          <InfoField
            title="Opportunity / CRM ID"
            hoverText={TIP.opportunityCRMToolTip}
            value={opCrmID || ""}
            onChange={opCrmIDOnChange}
            disabled={!(project || forceCreateNew)}
          />
          <Select
            isClearable={false}
            title="Sector"
            className={sectors && sectors.includes(sector) ? "" : "is-invalid"}
            options={makeSelectOptions(sectors)}
            value={{
              label: sector,
              value: sector
            }}
            onChange={sectorOnChange}
            isdisabled={!(project || forceCreateNew)}
          />
          <InfoField
            title="Major Program"
            hoverText={TIP.majorProgramToolTip}
            value={majorProgram || ""}
            onChange={majorProgramOnChange}
            disabled={!(project || forceCreateNew)}
          />
          <InfoField
            title="Contract Value"
            hoverText={TIP.contractValueToolTip}
            value={ContractValue || "Not Specified"}
            onChange={setContractValue}
            debounce={true}
            readOnly
            disabled
          />
          <InfoField
            title="Start Date"
            hoverText={TIP.startDateToolTip}
            value={StartDate || "Not Specified"}
            onChange={setStartDate}
            debounce={true}
            readOnly
            disabled
          />
          <InfoField
            title="End Date"
            hoverText={TIP.endDateToolTip}
            value={EndDate || "Not Specified"}
            onChange={setEndDate}
            debounce={true}
            readOnly
            disabled
          />
        </>
      </EqualColumns>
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
          { label: "Proposal", value: PROJECT_TYPE.PROPOSAL }
        ]}
        isdisabled={!(project || forceCreateNew)}
      />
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
