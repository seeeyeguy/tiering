import React from "react";
import { render, screen } from "@testing-library/react";
import ProposalProjectStatus from "../ProposalProjectStatus";

const props = {
  proposalContractType: "9 - Fixed Price",
  proposalContractTypeOnChange: jest.fn(),
  proposalContractTypes: [
    "1 - FPLOE, T&M",
    "3 - CPLOE",
    "5 - Cost Plus",
    "9 - Fixed Price",
  ],
  strategicImportance: "9 - High",
  strategicImportanceOnChange: jest.fn(),
  strategicImportances: ["1 - Very Low", "3 - Low", "5 - Medium", "9 - High"],
  programType: "9 - Development",
  programTypeOnChange: jest.fn(),
  programTypes: [
    "1 - Study",
    "3 - O&M, Services",
    "5 - Production",
    "9 - Development",
  ],
  solutionType: "9 - End-to-end",
  solutionTypeOnChange: jest.fn(),
  solutionTypes: [
    "1 - Component",
    "3 - Sub-System or Services",
    "5 - System",
    "9 - End-to-end",
  ],
  soleSource: "9 - Yes",
  soleSourceOnChange: jest.fn(),
  soleSources: ["0 - No", "9 - Yes"],
  l3HarrisRole: "9 - Prime, Partnership, JV",
  l3HarrisRoleOnChange: jest.fn(),
  l3HarrisRoles: [
    "1 - Supplier",
    "3 - Subcontractor to L3H",
    "5 - Subcontract, Sub Prime",
    "9 - Prime, Partnership, JV",
  ],
  strategicBeachhead: "9 - Yes",
  strategicBeachheadOnChange: jest.fn(),
  strategicBeachheads: ["0 - No", "9 - Yes"],
  opportunityType: "9 - Follow On / ECP",
  opportunityTypeOnChange: jest.fn(),
  opportunityTypes: ["0 - New Work / Recompete ", "9 - Follow On / ECP"],
};

test("renders all proposal status fields with correct values", () => {
  render(<ProposalProjectStatus project={{ id: 1 }} {...props} />);

  // Should have 8 nodes with a value of "9 - <text>"
  expect(screen.getAllByText(/9/)).toHaveLength(8);
});
