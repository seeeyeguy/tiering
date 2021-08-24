import React from "react";
import { render, screen } from "@testing-library/react";
import ProjectStatus from "../ProjectStatus";
import { dropdowns } from "./mocks/fixtures";

const props = {
  contractType: "9 - Fixed Price (or IRAD)",
  contractTypes: dropdowns.contract_types,
  customer: "9 - Very Difficult",
  customers: dropdowns.customers,
  dependency: "9 - Major Effort",
  dependencies: dropdowns.dependencies,
  mr: "9 - No MR",
  mrs: dropdowns.mrs,
  schedule: "9 - No Slack",
  schedules: dropdowns.schedules,
  strategic: "9 - Critical",
  strategics: dropdowns.strategics,
  sub_k_sc: "9 - Small Business Sole Source Dependence / Larger Sub-K Content",
  sub_k_scs: dropdowns.sub_k_scs,
  technical: "9 - Never Been Done Before",
  technicals: dropdowns.technicals,
};

test("renders all program/irad status fields with the correct values", () => {
  render(<ProjectStatus project={{ id: 1 }} {...props} />);

  expect(screen.getAllByText(/9/)).toHaveLength(8);
});
