import React from "react";
import styled from "styled-components";
import { TitledBox, EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faPlus } from "@fortawesome/free-solid-svg-icons";

import {
  Select,
  VirtualizedSelect,
  InputField,
} from "../../../components/StyledComponents";
import { PROJECT_TYPE } from "./CostFields";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
import IsActiveToggle from "./IsActiveToggle";
import SegmentSectorDivisionMapping from "./resources/segmentSectorDivisionMapping.json";
import SelectProjectModal from "./SelectProjectModal";
import CreateNewProjectModal from "./CreateNewProjectModal";
import * as API from "./api";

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
  projectLastEditedTime,
  projectNameOnChange,
  projectOnChange,
  projectType,
  isActive,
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
  modalVisible,
  setModalVisible,
  loadProject,
}) => {
  const [newProjectModalVisible, setNewProjectModalVisible] = React.useState(
    false
  );
  const [newProjectName, setNewProjectName] = React.useState("");

  const paValid = !project || paNumber;

  const segments = Object.keys(SegmentSectorDivisionMapping).sort();

  const [searchType, setSearchType] = React.useState("pa_number");
  const [searchTerm, setSearchTerm] = React.useState("");

  const [sectors, setSectors] = React.useState([]);
  const [divisions, setDivisions] = React.useState([]);

  React.useEffect(() => {
    if (
      segment &&
      Object.keys(SegmentSectorDivisionMapping[segment]) !== sectors
    ) {
      setSectors(Object.keys(SegmentSectorDivisionMapping[segment]));
    }
  }, [segment]);

  React.useEffect(() => {
    if (sector && SegmentSectorDivisionMapping[segment][sector] !== divisions) {
      setDivisions(SegmentSectorDivisionMapping[segment][sector]);
    }
  }, [sector]);

  return (
    <TitledBox title="Project Identification" style={{ position: "relative" }}>
      {/* Controls to open Modal */}
      <TopRightHoverable>
        <label onClick={() => setNewProjectModalVisible(true)}>
          Create New <FontAwesomeIcon icon={faPlus} />
        </label>{" "}
        |{" "}
        <label onClick={() => setModalVisible(true)}>
          Search <FontAwesomeIcon icon={faSearch} />
        </label>
      </TopRightHoverable>
      {/* Select Project Modal */}
      <SelectProjectModal
        visible={modalVisible}
        onRowClick={null}
        buttonCancelAction={() => setModalVisible(false)}
        searchType={searchType}
        setSearchType={type => setSearchType(type)}
        searchTerm={searchTerm}
        setSearchTerm={term => setSearchTerm(term)}
        setProject={projectOnChange}
        projectLastEditedTime={projectLastEditedTime}
      />
      {/* New Project Modal */}
      <CreateNewProjectModal
        visible={newProjectModalVisible}
        projectName={newProjectName}
        setProjectName={e => setNewProjectName(e.target.value)}
        buttonCancelAction={() => setNewProjectModalVisible(false)}
        buttonCreateAction={() => {
          API.createNewProject({
            proj_description: newProjectName,
          }).then(resp => {
            loadProject(resp.id);
          });
          setNewProjectModalVisible(false);
        }}
      />
      {/* Rest of page/original component */}
      <div className="columns is-mobile">
        <div className="column">
          <InputField
            title="Project Name"
            className={project && !projectName ? "is-invalid" : ""}
            value={projectName || ""}
            onChange={e => projectNameOnChange(e.target.value)}
            debounce={true}
            disabled={!project}
          />
        </div>
        <div className="column is-4">
          <IsActiveToggle
            isActive={isActive}
            toggleIsActive={toggleIsActive}
            project={project}
            toggleState={toggleState}
          />
        </div>
      </div>
      <EqualColumns>
        <>
          <InputField
            className={paValid ? "" : "is-invalid"}
            placeholder={paValid ? "" : "PA is required"}
            title="PA Number"
            value={paNumber || ""}
            onChange={paNumberOnChange}
            debounce={true}
            disabled={!project}
          />
          <Select
            isClearable={false}
            title="Segment"
            className={segments.includes(segment) ? "" : "is-invalid"}
            options={makeSelectOptions(segments)}
            value={{
              label: segment,
              value: segment,
            }}
            onChange={segmentOnChange}
            isDisabled={!project}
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
                    value: division,
                  }
                : {
                    label: "Defensive Solutions",
                    value: "Defensive Solutions",
                  }
            }
            onChange={divisionOnChange}
            isDisabled={!project}
          />
        </>
        <>
          <InputField
            title="Opportunity / CRM ID"
            value={opCrmID || ""}
            onChange={opCrmIDOnChange}
            disabled={!project}
            />
          <Select
            isClearable={false}
            title="Sector"
            className={sectors && sectors.includes(sector) ? "" : "is-invalid"}
            options={makeSelectOptions(sectors)}
            value={{
              label: sector,
              value: sector,
            }}
            onChange={sectorOnChange}
            isDisabled={!project}
            />

          <InputField
            title="Major Program"
            value={majorProgram || ""}
            onChange={majorProgramOnChange}
            disabled={!project}
            />
        </>
      </EqualColumns>
      <Select
        isClearable={false}
        title="Project Type"
        value={
          projectType === PROJECT_TYPE.PROGRAM
            ? { label: "Program", value: PROJECT_TYPE.PROGRAM }
            : { label: "IR&D", value: PROJECT_TYPE.IRAD }
        }
        onChange={onChangeProjectType}
        options={[
          { label: "Program", value: PROJECT_TYPE.PROGRAM },
          { label: "IR&D", value: PROJECT_TYPE.IRAD },
        ]}
        isDisabled={!project}
      />
    </TitledBox>
  );
};

export default ProjectInfo;
