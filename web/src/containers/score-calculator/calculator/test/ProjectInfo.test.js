import React from "react";
import { server } from "test/mocks/server";
import { render, screen, waitFor } from "@testing-library/react";
import ProjectInfo from "../ProjectInfo";
import { PROJECT_TYPE } from "../CostFields";
import SelectProjectModal from "../SelectProjectModal";

const props = {
  project: 1,
  projectName: "Test Project",
  isActive: false,
  projectType: PROJECT_TYPE.PROPOSAL,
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
};

test("render the fields in project info", () => {
  render(<ProjectInfo {...props} />);

  expect(screen.getAllByTestId("projectinfo_project_name")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_active_toggle")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_pa_number")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_project_name")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_crm_id")).toHaveLength(1);
  expect(screen.getAllByText("Segment")).toHaveLength(1);
  expect(screen.getAllByText("Sector")).toHaveLength(1);
  expect(screen.getAllByText("Division")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_business_unit")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_major_program")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_contract_value")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_contracts_manager")).toHaveLength(
    1
  );
  expect(screen.getAllByTestId("projectinfo_program_manager")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_finance_manager")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_start_date")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_end_date")).toHaveLength(1);
  expect(screen.getAllByTestId("projectinfo_project_type")).toHaveLength(1);

  expect(screen.getAllByText("Create New Project")).toHaveLength(1);
  expect(screen.getAllByText("Search Projects")).toHaveLength(2);
  expect(screen.getAllByText("Really Delete Project?")).toHaveLength(1);
});

test("render the values of the fields in project info", () => {
  render(<ProjectInfo {...props} />);

  expect(screen.getByTestId("projectinfo_project_name")).toHaveValue(
    "Test Project"
  );
  expect(screen.getByTestId("projectinfo_pa_number")).toHaveValue("PA Number");
  expect(screen.getByTestId("projectinfo_project_name")).toHaveValue(
    "Test Project"
  );
  expect(screen.getByTestId("projectinfo_crm_id")).toHaveValue("CRM ID");

  expect(screen.getByTestId("projectinfo_business_unit")).toHaveValue(
    "Business Unit"
  );
  expect(screen.getByTestId("projectinfo_major_program")).toHaveValue(
    "Major Program"
  );
  expect(screen.getByTestId("projectinfo_contract_value")).toHaveValue(
    "Not Specified"
  );
  expect(screen.getByTestId("projectinfo_contracts_manager")).toHaveValue(
    "Not Specified"
  );
  expect(screen.getByTestId("projectinfo_program_manager")).toHaveValue(
    "Not Specified"
  );
  expect(screen.getByTestId("projectinfo_finance_manager")).toHaveValue(
    "Not Specified"
  );
  expect(screen.getByTestId("projectinfo_start_date")).toHaveValue(
    "Not Specified"
  );
  expect(screen.getByTestId("projectinfo_end_date")).toHaveValue(
    "Not Specified"
  );
});
