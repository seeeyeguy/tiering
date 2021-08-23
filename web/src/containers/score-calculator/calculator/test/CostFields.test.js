import React from "react";
import { render, screen } from "@testing-library/react";
import CostFields, { PROJECT_TYPE } from "../CostFields";

const props = {
  project: 1,
  iradCost: 1.0,
  programRevenue: 2.0,
  programOI: 3.0,
};

describe("render the appropriate input fields & their values depending on the project type", () => {
  test("render the appropriate input field depending on the project type", () => {
    // Start with IRAD
    const { rerender } = render(<CostFields projectType={PROJECT_TYPE.IRAD} />);

    expect(screen.getAllByTestId("irad_cost_field")).toHaveLength(1);

    // Switch to Program
    rerender(<CostFields projectType={PROJECT_TYPE.PROGRAM} />);
    expect(screen.getAllByTestId("program_revenue_field")).toHaveLength(1);
    expect(screen.getAllByTestId("program_oi_field")).toHaveLength(1);

    // Finally switch to Proposal
    rerender(<CostFields projectType={PROJECT_TYPE.PROPOSAL} />);
    expect(screen.getAllByTestId("proposal_value_field")).toHaveLength(1);
  });

  test("render the appropriate input field values depending on the project type", () => {
    // Start with IRAD
    const { rerender } = render(
      <CostFields projectType={PROJECT_TYPE.IRAD} {...props} />
    );

    expect(screen.getByTestId("irad_cost_field")).toHaveValue(1.0);

    // Switch to Program
    rerender(<CostFields projectType={PROJECT_TYPE.PROGRAM} {...props} />);
    expect(screen.getByTestId("program_revenue_field")).toHaveValue(2.0);
    expect(screen.getByTestId("program_oi_field")).toHaveValue(3.0);

    // Finally switch to Proposal
    rerender(<CostFields projectType={PROJECT_TYPE.PROPOSAL} {...props} />);
    expect(screen.getByTestId("proposal_value_field")).toHaveValue(2.0);
  });
});
