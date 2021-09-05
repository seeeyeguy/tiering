import React from "react";
import { screen } from "@testing-library/react";
import { renderWithProvider } from "test/test-utils";
import ProposalProjectStatus from "../ProposalProjectStatus";

const props = {
  proposalContractType: "9 - Fixed Price",
  proposalContractTypes: [
    "1 - FPLOE, T&M",
    "3 - CPLOE",
    "5 - Cost Plus",
    "9 - Fixed Price",
  ],
  strategicImportance: "9 - High",
  strategicImportances: ["1 - Very Low", "3 - Low", "5 - Medium", "9 - High"],
  programType: "9 - Development",
  programTypes: ["1 - Study", "3 - O&M, Services", "5 - Production", "9 - Development"],
  solutionType: "9 - End-to-end",
  solutionTypes: [
    "1 - Component",
    "3 - Sub-System or Services",
    "5 - System",
    "9 - End-to-end",
  ],
  soleSource: "9 - Yes",
  soleSources: ["0 - No", "9 - Yes"],
  l3HarrisRole: "9 - Prime, Partnership, JV",
  l3HarrisRoles: [
    "1 - Supplier",
    "3 - Subcontractor to L3H",
    "5 - Subcontract, Sub Prime",
    "9 - Prime, Partnership, JV",
  ],
  strategicBeachhead: "9 - Yes",
  strategicBeachheads: ["0 - No", "9 - Yes"],
  opportunityType: "9 - Follow On / ECP",
  opportunityTypes: ["0 - New Work / Recompete ", "9 - Follow On / ECP"],
  onFieldChange: jest.fn(),
};

test("renders all proposal status fields with correct values", () => {
  renderWithProvider(<ProposalProjectStatus project={{ id: 1 }} {...props} />);

  // Should have 8 nodes with a value of "9 - <text>"
  expect(screen.getAllByText(/9/)).toHaveLength(8);
});
