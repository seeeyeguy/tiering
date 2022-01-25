import React from "react";
import { screen } from "@testing-library/react";
import { renderWithProvider } from "test/test-utils";
import ProjectInfo from "../ProjectInfo";
import { PROJECT_TYPE } from "../CostFields";

const props = {
  project: 1,
  projectName: "Test Project",
  isActive: false,
  paNumber: "PA Number",
  opCrmID: "CRM ID",
  sector: "Electronic Warfare",
  segment: "SAS",
  division: "Mission Solutions",
  majorProgram: "Major Program",
  businessUnit: "Business Unit",
  searchProjectsModalVisible: false,
  setSearchProjectsModalVisible: false,
  newProjectModalVisible: false,
  setNewProjectModalVisible: false,
  toggleVisibleModals: false,
  onFieldChange: jest.fn(),
};

test("render the fields in project info", () => {
  renderWithProvider(<ProjectInfo {...props} />);

  expect(screen.getAllByTestId(/projectinfo/)).toHaveLength(13);

  expect(screen.getAllByText("Segment")).toHaveLength(1);
  expect(screen.getAllByText("Sector")).toHaveLength(1);
  expect(screen.getAllByText("Division")).toHaveLength(1);

  expect(screen.getAllByText("Create New Project")).toHaveLength(1);
  expect(screen.getAllByText("Search Projects")).toHaveLength(2);
  expect(screen.getAllByText("Really Delete Project?")).toHaveLength(1);
});

test("render the values of the fields in project info", () => {
  // Setting projectType to Proposal initially
  // Note: the only change is that when projectType is Program/IRAD it
  // will render an input field for Program Manager instead of BD Manager
  // when it is a Proposal
  const { rerender } = renderWithProvider(
    <ProjectInfo projectType={PROJECT_TYPE.PROPOSAL} {...props} />
  );

  expect(screen.getByTestId("projectinfo_project_name")).toHaveValue("Test Project");
  expect(screen.getByTestId("projectinfo_pa_number")).toHaveValue("PA Number");
  expect(screen.getByTestId("projectinfo_project_name")).toHaveValue("Test Project");
  expect(screen.getByTestId("projectinfo_crm_id")).toHaveValue("CRM ID");

  expect(screen.getByTestId("projectinfo_business_unit")).toHaveValue("Business Unit");
  expect(screen.getByTestId("projectinfo_major_program")).toHaveValue("Major Program");
  expect(screen.getByTestId("projectinfo_contract_value")).toHaveValue("Not Specified");
  expect(screen.getByTestId("projectinfo_contracts_manager")).toHaveValue(
    "Not Specified"
  );
  expect(screen.getByTestId("projectinfo_finance_manager")).toHaveValue(
    "Not Specified"
  );
  expect(screen.getByTestId("projectinfo_start_date")).toHaveValue("Not Specified");
  expect(screen.getByTestId("projectinfo_end_date")).toHaveValue("Not Specified");

  // Will verify the change between the use of the input field for the
  // BD Manager when it is a Proposal and Program Manger when it is not
  expect(screen.getByTestId("projectinfo_bd_manager")).toHaveValue("Not Specified");

  // Switch to Program
  rerender(<ProjectInfo projectType={PROJECT_TYPE.PROGRAM} {...props} />);
  expect(screen.getByTestId("projectinfo_program_manager")).toHaveValue(
    "Not Specified"
  );

  // Switch to IRAD
  rerender(<ProjectInfo projectType={PROJECT_TYPE.IRAD} {...props} />);
  expect(screen.getByTestId("projectinfo_program_manager")).toHaveValue(
    "Not Specified"
  );
});
