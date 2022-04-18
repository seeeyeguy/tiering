/* eslint-disable no-nested-ternary */
import React from "react";
import styled from "styled-components";
import { TitledBox, EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faPlus, faTrashAlt } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { useGetPMEODataQuery, useGetCRMDataQuery } from "services/api";
import API from "utils/api";
import * as TIP from "./ToolTipText";
import { Select, InputField, InfoField } from "../../../components/StyledComponents";
import { PROJECT_TYPE } from "./CostFields";
import { isNonNil, makeSelectOptions } from "../../../utils/fieldHelpers";
import IsActiveToggle from "./IsActiveToggle";
import SegmentSectorDivisionMapping from "./resources/segmentSectorDivisionMapping.json";
import SelectProjectModal from "./SelectProjectModal";
import CreateNewProjectModal from "./CreateNewProjectModal";
import DeleteProjectModal from "./DeleteProjectModal";
import { deleteProject, checkIfPAActive } from "./api";
import { GetIsAdmin } from "../../api";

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

const ProjectInfo = ({
  project,
  projectName,
  forceCreateNew,
  projectLastEditedTime,
  projectOnChange,
  projectType,
  isActive,
  activityButtonLocked,
  setActive,
  setActivityButtonLocked,
  toggleIsActive,
  toggleState,
  paNumber,
  opCrmID,
  sector,
  segment,
  division,
  majorProgram,
  businessUnit,
  searchProjectsModalVisible,
  setSearchProjectsModalVisible,
  initializeNewProject,
  loadProjectByNameAndPAOrCrm,
  newProjectModalVisible,
  setNewProjectModalVisible,
  toggleVisibleModals,
  programManager,
  bdManager,
  contractsManager,
  financeManager,
  startDate,
  endDate,
  contractValue,
  onFieldChange,
}) => {
  const paValid =
    (projectType === PROJECT_TYPE.PROGRAM || projectType === PROJECT_TYPE.IRAD) &&
    paNumber?.length > 0;
  const [searchType, setSearchType] = React.useState("pa_number");
  const [searchTerm, setSearchTerm] = React.useState("");
  const [deleteModalVisible, setDeleteModalVisible] = React.useState(false);
  const [userIsAdmin, setUserIsAdmin] = React.useState(false);
  const { data: pmeoData } = useGetPMEODataQuery(
    { pa_number: paNumber },
    {
      skip: !isNonNil(paNumber),
      refetchOnMountOrArgChange: 30,
    }
  );
  const { data: crmData } = useGetCRMDataQuery(
    { crm_id: opCrmID },
    { skip: !isNonNil(opCrmID), refetchOnMountOrArgChange: 30 }
  );
  const [sectors, setSectors] = React.useState(/** @type {string[]} */ ([]));
  const [divisions, setDivisions] = React.useState([]);

  const [_mode, setMode] = React.useState(null);

  const [isSegmentDisabled, setIsSegmentDisabled] = React.useState(true);
  const [isSectorDisabled, setIsSectorDisabled] = React.useState(true);
  const [isDivisionDisabled, setIsDivisionDisabled] = React.useState(true);

  const [isSegmentHighlighted, setIsSegmentHighlighted] = React.useState(false);
  const [isSectorHighlighted, setIsSectorHighlighted] = React.useState(false);
  const [isDivisionHighlighted, setIsDivisionHighlighted] = React.useState(false);

  // To track previous and current org values for when CRM data overwrites
  // existing data.
  const [segmentState, setSegmentState] = React.useState({
    previous: "",
    current: "",
  });
  const [sectorState, setSectorState] = React.useState({
    previous: "",
    current: "",
  });
  const [divisionState, setDivisionState] = React.useState({
    previous: "",
    current: "",
  });

  // Update org tracking states when CRM data is loaded.
  React.useEffect(() => {
    setSegmentState(s => ({ previous: s.current, current: segment }));
  }, [segment]);

  React.useEffect(() => {
    setSectorState(s => ({ previous: s.current, current: sector }));
  }, [sector]);

  React.useEffect(() => {
    setDivisionState(s => ({ previous: s.current, current: division }));
  }, [division]);

  // Update the highlight and dropdown disabled properties as needed.
  React.useEffect(() => {
    if (opCrmID) {
      if (isNonNil(crmData)) {
        // At this point, project data was already replaced (if needed to be replaced)
        // in calcSlice.

        // Check if project segment data maps but CRM segment data doesn't map.
        if (
          segmentOptions?.some(
            segmentOption => segmentState.previous === segmentOption.value
          ) &&
          !segmentOptions?.some(
            segmentOption => segmentState.current === segmentOption.value
          )
        ) {
          // Project segment data was not replaced, but
          // make field editable.
          setIsSegmentHighlighted(false);
          setIsSegmentDisabled(false);
        } else {
          // Project segment data was replaced with CRM data, so
          // check if new segment data maps.
          if (segmentOptions?.some(segmentOption => segmentOption.value === segment)) {
            // Project segment data replaced by CRM maps, turn off
            // highlight and disable field.
            setIsSegmentHighlighted(false);
            setIsSegmentDisabled(true);
          } else {
            // Project segment data replaced by CRM doesn't map, turn on
            // highlight and make field editable.
            setIsSegmentHighlighted(true);
            setIsSegmentDisabled(false);
          }
        }

        // Check if project sector data maps but CRM sector data doesn't map.
        if (
          sectors?.includes(sectorState.previous) &&
          !sectors?.includes(sectorState.current)
        ) {
          // Project sector data was not replaced, but
          // make field editable.
          setIsSectorHighlighted(false);
          setIsSectorDisabled(false);
        } else {
          // Project sector data was replaced with CRM data, so
          // check if new sector data maps.
          if (sectors?.includes(sector)) {
            // Project sector data replaced by CRM maps, turn off
            // highlight and disable field.
            setIsSectorHighlighted(false);
            setIsSectorDisabled(true);
          } else {
            // Project sector data replaced by CRM doesn't map, turn on
            // highlight and make field editable.
            setIsSectorHighlighted(true);
            setIsSectorDisabled(false);
          }
        }

        // Check if project division data maps but CRM division data doesn't map.
        if (
          divisions?.includes(divisionState.previous) &&
          !divisions?.includes(divisionState.current)
        ) {
          // Project division data was not replaced, but
          // make field editable.
          setIsDivisionHighlighted(false);
          setIsDivisionDisabled(false);
        } else {
          // Project division data was replaced with CRM data, so
          // check if new division data maps.
          if (divisions?.includes(division)) {
            // Project division data replaced by CRM maps, turn off
            // highlight and disable field.
            setIsDivisionHighlighted(false);
            setIsDivisionDisabled(true);
          } else {
            // Project division data replaced by CRM doesn't map, turn on
            // highlight and make field editable.
            setIsDivisionHighlighted(true);
            setIsDivisionDisabled(false);
          }
        }
      }
    } else {
      // No opportunity/CRM ID

      // Check if project segment data maps.
      if (segmentOptions?.some(segmentOption => segmentOption.value === segment)) {
        setIsSegmentHighlighted(false);
        setIsSegmentDisabled(true);
      } else {
        setIsSegmentHighlighted(true);
        setIsSegmentDisabled(false);
      }

      // Check if project sector data maps.
      if (sectors?.includes(sector)) {
        setIsSectorHighlighted(false);
        setIsSectorDisabled(true);
      } else {
        setIsSectorHighlighted(true);
        setIsSectorDisabled(false);
      }

      // Check if project division data maps.
      if (divisions?.includes(division)) {
        setIsDivisionHighlighted(false);
        setIsDivisionDisabled(true);
      } else {
        setIsDivisionHighlighted(true);
        setIsDivisionDisabled(false);
      }
    }
  }, [crmData, sectors, divisions, segmentState, sectorState, divisionState]);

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
  }, [sector, segment]);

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
        projectType={projectType}
        visible={newProjectModalVisible}
        buttonCancelAction={() => setNewProjectModalVisible(false)}
        initializeNewProject={initializeNewProject}
        loadProjectByNameAndPAOrCrm={loadProjectByNameAndPAOrCrm}
        switchToSearchAction={toggleVisibleModals}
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
            onChange={onFieldChange("proj_description")}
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
              <FontAwesomeIcon icon={faTrashAlt} />
              &nbsp;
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
              projectType === PROJECT_TYPE.PROPOSAL || paValid ? "" : "is-invalid"
            }
            hoverText={TIP.paNumberToolTip}
            placeholder={
              projectType === PROJECT_TYPE.PROPOSAL || paValid ? "" : "PA is required"
            }
            title="PA Number"
            value={paNumber || ""}
            onChange={onFieldChange("pa_number")}
            style={{ textTransform: "uppercase" }}
            debounce
            disabled={!(project || forceCreateNew)}
            data-testid="projectinfo_pa_number"
          />
          <Select
            className={
              segment ? (isSegmentHighlighted ? "is-warning" : "") : "is-invalid"
            }
            isClearable={false}
            title="Segment"
            options={segmentOptions}
            value={{
              label: segment,
              value: segment,
            }}
            onChange={onFieldChange("segment")}
            isDisabled={isSegmentDisabled}
            data-testid="projectinfo_segment"
          />
          <Select
            className={
              division ? (isDivisionHighlighted ? "is-warning" : "") : "is-invalid"
            }
            isClearable={false}
            title="Division"
            options={makeSelectOptions(divisions)}
            maxMenuHeight={5000}
            value={{
              label: division,
              value: division,
            }}
            onChange={onFieldChange("division")}
            isDisabled={isDivisionDisabled}
            data-testid="projectinfo_division"
          />
          <InputField
            title="Business Unit / Product Line"
            value={businessUnit || ""}
            onChange={onFieldChange("business_unit")}
            disabled={isNonNil(pmeoData?.business_unit)}
            debounce
            data-testid="projectinfo_business_unit"
          />
          <InputField
            title="Contracts Manager"
            value={contractsManager || "Not Specified"}
            onChange={onFieldChange("contracts_manager")}
            debounce
            readOnly
            disabled
            data-testid="projectinfo_contracts_manager"
          />
          {projectType === PROJECT_TYPE.PROPOSAL ? (
            <InputField
              title={"BD Manager"}
              value={bdManager || "Not Specified"}
              onChange={onFieldChange("bd_manager")}
              readOnly
              disabled
              data-testid="projectinfo_bd_manager"
            />
          ) : (
            <InputField
              title={"Program Manager"}
              value={programManager || "Not Specified"}
              onChange={onFieldChange("program_manager")}
              readOnly
              disabled
              data-testid="projectinfo_program_manager"
            />
          )}

          <InputField
            title="Finance Manager"
            value={financeManager || "Not Specified"}
            onChange={onFieldChange("finance_manager")}
            readOnly
            disabled
            data-testid="projectinfo_finance_manager"
          />
        </>
        <>
          <InfoField
            className={
              projectType !== PROJECT_TYPE.PROPOSAL || opCrmID ? "" : "is-invalid"
            }
            title="Opportunity / CRM ID"
            hoverText={TIP.opportunityCRMToolTip}
            value={opCrmID || ""}
            onChange={onFieldChange("opportunity_id")}
            debounce
            debounceTimeout={1500}
            disabled={!(project || forceCreateNew)}
            data-testid="projectinfo_crm_id"
          />
          <Select
            className={
              sector ? (isSectorHighlighted ? "is-warning" : "") : "is-invalid"
            }
            isClearable={false}
            title="Sector"
            options={makeSelectOptions(sectors)}
            value={{
              label: sector,
              value: sector,
            }}
            onChange={onFieldChange("sector")}
            isDisabled={isSectorDisabled}
            data-testid="projectinfo_sector"
          />
          <InfoField
            title="Major Program"
            hoverText={TIP.majorProgramToolTip}
            value={majorProgram || ""}
            onChange={onFieldChange("mp")}
            disabled={!(project || forceCreateNew)}
            data-testid="projectinfo_major_program"
          />
          <InfoField
            title="Contract Value"
            hoverText={TIP.contractValueToolTip}
            value={contractValue || "Not Specified"}
            onChange={onFieldChange("contract_value")}
            debounce
            readOnly
            disabled
            data-testid="projectinfo_contract_value"
          />
          <InfoField
            title="Start Date"
            hoverText={TIP.startDateToolTip}
            // Regex takes all characters up until the character 'T'
            value={startDate ? startDate.match("^[^T]*") : "Not Specified"}
            onChange={onFieldChange("start_date")}
            readOnly
            disabled
            data-testid="projectinfo_start_date"
          />
          <InfoField
            title="End Date"
            hoverText={TIP.endDateToolTip}
            // Regex takes all characters up until the character 'T'
            value={endDate ? endDate.match("^[^T]*") : "Not Specified"}
            onChange={onFieldChange("end_date")}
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
          onChange={onFieldChange("project_type")}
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
