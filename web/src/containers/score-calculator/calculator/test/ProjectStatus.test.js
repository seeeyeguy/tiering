import React from "react";
import { render, screen } from "@testing-library/react";
import { projectDropdowns } from "test/mocks/calculator/fixtures";
import ProjectStatus from "../ProjectStatus";

const props = {
  contractType: "9 - Fixed Price (or IRAD)",
  contractTypes: projectDropdowns.contract_types,
  customer: "9 - Very Difficult",
  customers: projectDropdowns.customers,
  dependency: "9 - Major Effort",
  dependencies: projectDropdowns.dependencies,
  mr: "9 - No MR",
  mrs: projectDropdowns.mrs,
  schedule: "9 - No Slack",
  schedules: projectDropdowns.schedules,
  strategic: "9 - Critical",
  strategics: projectDropdowns.strategics,
  sub_k_sc: "9 - Small Business Sole Source Dependence / Larger Sub-K Content",
  sub_k_scs: projectDropdowns.sub_k_scs,
  technical: "9 - Never Been Done Before",
  technicals: projectDropdowns.technicals,
  onFieldChange: jest.fn(),
};

test("renders all program/irad status fields with the correct values", () => {
  render(<ProjectStatus project={{ id: 1 }} {...props} />);

  expect(screen.getAllByText(/9/)).toHaveLength(8);
});
