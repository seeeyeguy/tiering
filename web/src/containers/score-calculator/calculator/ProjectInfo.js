import React from "react";
import styled from "styled-components";
import { TitledBox, EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";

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

const TopRightHoverable = styled.div`
  position: absolute;
  top: 1rem;
  right: 1.5rem;
  color: var(--color-stealth);
  font-weight: bold;

  &:hover {
    color: var(--color-data-blue);
    cursor: pointer;
  }
`;

const ProjectInfo = ({
  project,
  projects,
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
}) => {
  const paOrOpIdValid = !project || opCrmID || paNumber;

  const segments = Object.keys(SegmentSectorDivisionMapping).sort();

  const [searchType, setSearchType] = React.useState("pa_number");
  const [searchTerm, setSearchTerm] = React.useState("");

  const sectors = (segment
    ? Object.keys(SegmentSectorDivisionMapping[segment])
    : () => {
        const allSectors = Array();
        for (const segment in segments) {
          allSectors.push(Object.keys(SegmentSectorDivisionMapping[segment]));
        }
        return allSectors;
      }
  ).sort();

  const divisions = (sector && segment
    ? SegmentSectorDivisionMapping[segment][sector]
    : () => {
        const allDivisions = Array();
        for (const segment in segments) {
          allDivisions.push(SegmentSectorDivisionMapping[segment]);
        }
        return allDivisions;
      }
  ).sort();

  return (
    <TitledBox title="Project Identification" style={{ position: "relative" }}>
      {/* Controls to open Modal */}
      <TopRightHoverable onClick={() => setModalVisible(true)}>
        Search Projects... <FontAwesomeIcon icon={faSearch} />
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
      />
      {/* Rest of page/original component */}
      <div className="columns is-mobile">
        <div className="column">
          <VirtualizedSelect
            creatable
            value={project ? { label: project, project } : null}
            options={makeSelectOptions(projects)}
            onChange={projectOnChange}
            ignoreAccents={false}
            title="Project Name"
            hoverText={project || null}
            placeholder="Enter Project Name"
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
            className={paOrOpIdValid ? "" : "is-invalid"}
            placeholder={
              paOrOpIdValid ? "" : "Either PA or Opportunity ID is required"
            }
            title="PA Number"
            value={paNumber || ""}
            onChange={paNumberOnChange}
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
          />
          <Select
            isClearable={false}
            title="Division"
            options={makeSelectOptions(divisions)}
            className={divisions.includes(division) ? "" : "is-invalid"}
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
          />
        </>
        <>
          <InputField
            title="Opportunity / CRM ID"
            className={paOrOpIdValid ? "" : "is-invalid"}
            placeholder={
              paOrOpIdValid ? "" : "Either PA or Opportunity ID is required"
            }
            value={opCrmID || ""}
            onChange={opCrmIDOnChange}
          />
          <Select
            isClearable={false}
            title="Sector"
            className={sectors.includes(sector) ? "" : "is-invalid"}
            options={makeSelectOptions(sectors)}
            value={{
              label: sector,
              value: sector,
            }}
            onChange={sectorOnChange}
          />

          <InputField
            title="Major Program"
            value={majorProgram || ""}
            onChange={majorProgramOnChange}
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
      />
    </TitledBox>
  );
};

export default ProjectInfo;
