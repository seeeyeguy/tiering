import React from "react";
import { waitFor, screen } from "@testing-library/react";
import { renderWithProvider } from "test/test-utils";
import ProjectStatus from "../ProjectStatus";

const props = {
  contractType: "9 - Fixed Price (or IRAD)",
  customer: "9 - Very Difficult",
  dependency: "9 - Major Effort",
  mr: "9 - No MR",
  schedule: "9 - No Slack",
  strategic: "9 - Critical",
  sub_k_sc: "9 - Small Business Sole Source Dependence / Larger Sub-K Content",
  technical: "9 - Never Been Done Before",
  onFieldChange: jest.fn(),
};

test("renders all program/irad status fields with the correct values", () => {
  renderWithProvider(<ProjectStatus project={{ id: 1 }} {...props} />);
  waitFor(() => expect(screen.getAllByText(/9/)).toHaveLength(8));
});
