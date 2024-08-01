/* eslint-disable no-nested-ternary */
import React from "react";
import styled from "styled-components";
import { TitledBox, EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faMinusCircle,
  faPlus,
  faSearch,
  faTrashAlt,
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { useGetPMEODataQuery, useGetCRMDataQuery } from "services/api";
import { getOrgData } from "containers/admin/utils/api";
import API from "utils/api";
import WarningModal from "components/WarningModal";
import {
  deleteProject,
  checkIfPAActive,
  checkIfCRMActive,
} from "containers/score-calculator/calculator/api";
import * as TIP from "containers/score-calculator/calculator/ToolTipText";
import { Select, InputField, InfoField } from "components/StyledComponents";
import { PROJECT_TYPE } from "containers/score-calculator/calculator/CostFields";
import { isNonNil, makeSelectOptions } from "utils/fieldHelpers";
import IsActiveToggle from "containers/score-calculator/calculator/IsActiveToggle";
import SelectProjectModal from "containers/score-calculator/calculator/SelectProjectModal";
import CreateNewProjectModal from "containers/score-calculator/calculator/CreateNewProjectModal";
import { GetIsAdmin } from "containers/api";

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

const PmeoIcon = styled(FontAwesomeIcon)`
  position: absolute;
  right: 1em;
  top: 2.7em;
`;

const segmentOptions = [{ value: "SAS", label: "SAS" }];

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
  setSector,
  segment,
  setSegment,
  division,
  setDivision,
  majorProgram,
  associatedEtr,
  businessUnit,
  searchProjectsModalVisible,
  setSearchProjectsModalVisible,
  initializeNewProject,
  loadExistingProject,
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
  const paValid = projectType === PROJECT_TYPE.PROGRAM && paNumber?.length > 0;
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
  const [orgData, setOrgData] = React.useState([]);
  const [sectors, setSectors] = React.useState(/** @type {string[]} */ ([]));
  const [divisions, setDivisions] = React.useState([]);

  const [_mode, setMode] = React.useState(null);

  const [payloadSegment, setPayloadSegment] = React.useState("");
  const [payloadSector, setPayloadSector] = React.useState("");
  const [payloadDivision, setPayloadDivision] = React.useState("");

  const [isSegmentDisabled, setIsSegmentDisabled] = React.useState(true);
  const [isSectorDisabled, setIsSectorDisabled] = React.useState(true);
  const [isDivisionDisabled, setIsDivisionDisabled] = React.useState(true);

  const [isSegmentHighlighted, setIsSegmentHighlighted] = React.useState(false);
  const [isSectorHighlighted, setIsSectorHighlighted] = React.useState(false);
  const [isDivisionHighlighted, setIsDivisionHighlighted] = React.useState(false);

  const contractValueRef = React.useRef();

  React.useEffect(() => {
    contractValueRef.current = contractValue
      ? contractValue.toLocaleString("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        })
      : "";
  }, [contractValue]);

  React.useEffect(() => {
    setPayloadSegment("");
    setPayloadSector("");
    setPayloadDivision("");
    if (paNumber) {
      // If project type has PA Number or has both PA Number and
      // CRM ID, set payload data with PMEO data.
      if (isNonNil(pmeoData?.segment)) setPayloadSegment(pmeoData?.segment);
      if (isNonNil(pmeoData?.sector)) setPayloadSector(pmeoData?.sector);
      if (isNonNil(pmeoData?.division)) setPayloadDivision(pmeoData?.division);
    } else {
      // If project has just CRM ID, set payload data with
      // CRM data.
      setPayloadSegment(crmData?.segment);
      setPayloadSector(crmData?.sector);
      setPayloadDivision(crmData?.division);
    }
  }, [pmeoData, crmData]);

  React.useEffect(() => {
    // Only replace org fields with payload data if project data doesn't map
    // or payload data maps.
    if (
      !segmentOptions?.some(segmentOption => segmentOption.value === segment) ||
      segmentOptions?.some(segmentOption => segmentOption.value === payloadSegment)
    ) {
      if (payloadSegment) setSegment(payloadSegment);
    }
    if (!sectors?.includes(sector) || sectors?.includes(payloadSector)) {
      if (payloadSector) setSector(payloadSector);
    }
    if (!divisions?.includes(division) || divisions?.includes(payloadDivision)) {
      if (payloadDivision) setDivision(payloadDivision);
    }
  }, [payloadSegment, payloadSector, payloadDivision, sectors, divisions]);

  // Update the highlight and dropdown disabled properties accordingly.
  React.useEffect(() => {
    // Check if project segment data maps but payloadSegment doesn't.
    if (
      segmentOptions?.some(segmentOption => segmentOption.value === segment) &&
      !segmentOptions?.some(segmentOption => segmentOption.value === payloadSegment)
    ) {
      // Don't replace project segment data, but
      // make field editable.
      setIsSegmentHighlighted(false);
      setIsSegmentDisabled(false);
    } else {
      // Check if new segment replaced with payloadSegment maps.
      if (segmentOptions?.some(segmentOption => segmentOption.value === segment)) {
        // Project segment data replaced with payloadSegment maps, turn off
        // highlight and disable field.
        setIsSegmentHighlighted(false);
        setIsSegmentDisabled(true);
      } else {
        // Project segment data replaced with payloadSegment doesn't map, turn on
        // highlight and make field editable.
        setIsSegmentHighlighted(true);
        setIsSegmentDisabled(false);
      }
    }

    // Check if project sector data maps but payloadSector doesn't.
    if (sectors?.includes(sector) && !sectors?.includes(payloadSector)) {
      // Project sector data was not replaced, but
      // make field editable.
      setIsSectorHighlighted(false);
      setIsSectorDisabled(false);
    } else {
      // Check if new sector replaced with payloadSector maps.
      if (sectors?.includes(sector)) {
        // Project sector data replaced with payloadSector maps, turn off
        // highlight and disable field.
        setIsSectorHighlighted(false);
        setIsSectorDisabled(true);
      } else {
        // Project sector data replaced with payloadSector doesn't map, turn on
        // highlight and make field editable.
        setIsSectorHighlighted(true);
        setIsSectorDisabled(false);
      }
    }

    // Check if project division data maps but payloadDivision data doesn't.
    if (divisions?.includes(division) && !divisions?.includes(payloadDivision)) {
      // Project division data was not replaced, but
      // make field editable.
      setIsDivisionHighlighted(false);
      setIsDivisionDisabled(false);
    } else {
      // Check if new division replaced with payloadDivision maps.
      if (divisions?.includes(division)) {
        // Project division data replaced with payloadDivision maps, turn off
        // highlight and disable field.
        setIsDivisionHighlighted(false);
        setIsDivisionDisabled(true);
      } else {
        // Project division data replaced with payloadDivision doesn't map, turn on
        // highlight and make field editable.
        setIsDivisionHighlighted(true);
        setIsDivisionDisabled(false);
      }
    }
  }, [
    payloadSegment,
    payloadSector,
    payloadDivision,
    sectors,
    divisions,
    segment,
    sector,
    division,
  ]);

  React.useEffect(() => {
    getOrgData().then(data => {
      if (data) {
        const orgData = Object.values(data).map(value => ({
          id: value.id,
          sector: value.sector,
          division: value.division,
        }));

        setOrgData(m => [...m, ...orgData]);
      }
    });
  }, []);

  React.useEffect(() => {
    if (segment) {
      setSectors([...new Set(orgData.map(data => data.sector))]);
    }
  }, [segment, orgData]);

  React.useEffect(() => {
    if (sector) {
      setDivisions([
        ...new Set(
          orgData
            .filter(data => data.sector === sector)
            .map(filteredData => filteredData.division)
        ),
      ]);
    }
  }, [sector, segment, orgData]);

  React.useEffect(() => {
    axios.get(API.TIERING.v1.GET_MODE).then(resp => {
      setMode(resp.data.mode);
    });
    GetIsAdmin().then(resp => {
      setUserIsAdmin(resp.is_admin);
    });
  }, []);

  React.useEffect(() => {
    if (projectType === PROJECT_TYPE.PROGRAM) {
      checkIfPAActive(paNumber, segment).then(resp => {
        setActivityButtonLocked(resp.is_active_locked);
        if (resp.is_active !== null) {
          setActive(resp.is_active);
        }
      });
    }
  }, [paNumber, segment]);

  React.useEffect(() => {
    if (projectType === PROJECT_TYPE.PROPOSAL) {
      checkIfCRMActive(opCrmID).then(resp => {
        setActivityButtonLocked(resp.is_active_locked);
        if (resp.is_active !== null) {
          setActive(resp.is_active);
        }
      });
    }
  }, [opCrmID]);

  return (
    <TitledBox title="Project Identification" style={{ position: "relative" }}>
      {/* Controls to open Modal */}
      <TopRightHoverable>
        <label
          id="projectinfo_create_new"
          onClick={() => setNewProjectModalVisible(true)}
        >
          Create New <FontAwesomeIcon icon={faPlus} />
        </label>{" "}
        |{" "}
        <label
          id="projectinfo_search"
          onClick={() => setSearchProjectsModalVisible(true)}
        >
          Search <FontAwesomeIcon icon={faSearch} />
        </label>
      </TopRightHoverable>
      {/* Select Project Modal */}
      <SelectProjectModal
        id="projectinfo_select_modal"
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
        id="projectinfo_create_modal"
        projectType={projectType}
        projectPaNumber={paNumber}
        projectCrmId={opCrmID}
        paSaveSuccess={true}
        crmSaveSuccess={true}
        visible={newProjectModalVisible}
        buttonCancelAction={() => setNewProjectModalVisible(false)}
        initializeNewProject={initializeNewProject}
        loadExistingProject={loadExistingProject}
        switchToSearchAction={toggleVisibleModals}
      />
      {/* Rest of page/original component */}
      <div className="columns is-mobile">
        <div className="column" style={{ position: "relative" }}>
          <InfoField
            id="projectinfo_project_name"
            title="Project Name"
            hoverText={TIP.projectNameToolTip}
            className={
              projectType !== PROJECT_TYPE.PROPOSAL && !projectName ? "is-invalid" : ""
            }
            value={projectName || ""}
            onChange={onFieldChange("proj_description")}
            debounce
            disabled={
              !(project || forceCreateNew) || isNonNil(pmeoData?.proj_description)
            }
            data-testid="projectinfo_project_name"
          />
          {userIsAdmin ? (
            <DeleteButton
              id="projectinfo_delete_button"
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
            id="projectinfo_active_toggle"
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
          <div style={{ position: "relative" }}>
            <InfoField
              id="projectinfo_pa_number"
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
            {paNumber && pmeoData && Object.values(pmeoData)?.length ? (
              <PmeoIcon icon={faCheck} color={"green"} />
            ) : (
              <PmeoIcon icon={faMinusCircle} color={"orange"} />
            )}
          </div>
          <Select
            id="projectinfo_segment"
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
            id="projectinfo_division"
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
            id="projectinfo_business_unit"
            title="Business Unit / Product Line"
            value={businessUnit || ""}
            onChange={onFieldChange("business_unit")}
            disabled={isNonNil(pmeoData?.business_unit)}
            debounce
            data-testid="projectinfo_business_unit"
          />
          <InputField
            id="projectinfo_contracts_manager"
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
              id="projectinfo_bd_manager"
              title={"BD Manager"}
              value={bdManager || "Not Specified"}
              onChange={onFieldChange("bd_manager")}
              readOnly
              disabled
              data-testid="projectinfo_bd_manager"
            />
          ) : (
            <InputField
              id="projectinfo_program_manager"
              title={"Program Manager"}
              value={programManager || "Not Specified"}
              onChange={onFieldChange("program_manager")}
              readOnly
              disabled
              data-testid="projectinfo_program_manager"
            />
          )}

          <InputField
            id="projectinfo_finance_manager"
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
            id="projectinfo_crm_id"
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
            id="projectinfo_sector"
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
            id="projectinfo_major_program"
            title="Major Program"
            hoverText={TIP.majorProgramToolTip}
            value={majorProgram || ""}
            onChange={onFieldChange("mp")}
            disabled={!(project || forceCreateNew) || isNonNil(pmeoData?.mp)}
            data-testid="projectinfo_major_program"
          />
          {projectType === PROJECT_TYPE.PROPOSAL ? (
            <></>
          ) : (
            <InputField
              id="projectinfo_etr_association"
              title="ETR Association"
              value={associatedEtr || "Not Associated with an ETR"}
              onChange={onFieldChange("associated_etr")}
              readOnly
              disabled
              data-testid="projectinfo_etr_association"
            />
          )}
          <InputField
            id="projectinfo_contract_value"
            title="Contract Value"
            value={
              contractValue && contractValueRef.current
                ? contractValueRef.current.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })
                : ""
            }
            placeholder={"$0"}
            onChange={onFieldChange("contract_value")}
            debounce
            debounceTimeout={1000}
            disabled={pmeoData?.contract_value && pmeoData?.contract_value !== 0}
            data-testid="projectinfo_contract_value"
          />
          <InfoField
            id="projectinfo_start_date"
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
            id="projectinfo_end_date"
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
          id="projectinfo_project_type"
          isClearable={false}
          title="Project Type"
          value={
            projectType === PROJECT_TYPE.PROGRAM
              ? { label: "Program", value: PROJECT_TYPE.PROGRAM }
              : { label: "Proposal", value: PROJECT_TYPE.PROPOSAL }
          }
          onChange={onFieldChange("project_type")}
          options={[
            { label: "Program", value: PROJECT_TYPE.PROGRAM },
            { label: "Proposal", value: PROJECT_TYPE.PROPOSAL },
          ]}
          isDisabled={!(project || forceCreateNew)}
        />
      </div>
      <WarningModal
        id="projectinfo_deletemodal"
        toDelete={projectName || ""}
        warningText="Really Delete Project?"
        visible={deleteModalVisible}
        deleteAction={() => {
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
