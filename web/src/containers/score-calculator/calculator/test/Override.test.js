import React from "react";
import { render, screen, within } from "@testing-library/react";
import Overrides from "../Overrides";

const props = {
  proposedTier: 1,
  proposedTierJustification:
    "Team makeup is of sufficient maturity to mitigate the risks",
  onFieldChange: jest.fn(),
};

test("test rendering of override fields", () => {
  render(<Overrides {...props} />);

  expect(screen.getAllByText("Proposed Tier")).toHaveLength(1);
  expect(screen.getAllByText("Reason for Tiering Proposal")).toHaveLength(1);
});

test("test rendering of override fields values", () => {
  render(<Overrides {...props} />);

  const proposedTierWrapper = screen.getByTestId("override_proposed_tier");
  expect(within(proposedTierWrapper).getByText("1")).toHaveTextContent(1);

  const justificationWrapper = screen.getByTestId("override_justification");
  expect(
    within(justificationWrapper).getByText(
      "Team makeup is of sufficient maturity to mitigate the risks"
    )
  ).toHaveTextContent("Team makeup is of sufficient maturity to mitigate the risks");
});
