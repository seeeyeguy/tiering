import React from "react";
import { render, screen } from "@testing-library/react";
import ResultsSection from "../ResultsSection";
import { PROJECT_TYPE } from "../CostFields";

const props = {
  impact: 8,
  risk: 10,
  tier: 1,
  finalTier: 1,
};

describe("rendering of tiering calculation results fields for all project types", () => {
  test("renders the all the tiering calculation results fields for a proposal project type ", () => {
    render(<ResultsSection project_type={PROJECT_TYPE.PROPOSAL} {...props} />);

    expect(screen.getAllByText("Combined Score")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Tier")).toHaveLength(1);
    expect(screen.getAllByText("Final Tier")).toHaveLength(1);
  });

  test("renders the all the tiering calculation results fields for a program/irad project type ", () => {
    render(<ResultsSection project_type={PROJECT_TYPE.PROGRAM} {...props} />);

    expect(screen.getAllByText("Calculated Impact")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Tier")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Risk")).toHaveLength(1);
    expect(screen.getAllByText("Final Tier")).toHaveLength(1);
  });

  test("renders the change in fields when the project type is changed", () => {
    //Start with proposal
    const { rerender } = render(
      <ResultsSection project_type={PROJECT_TYPE.PROPOSAL} />
    );

    expect(screen.getAllByText("Combined Score")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Tier")).toHaveLength(1);
    expect(screen.getAllByText("Final Tier")).toHaveLength(1);

    //Switch to Program
    rerender(<ResultsSection project_type={PROJECT_TYPE.PROGRAM} />);
    expect(screen.getAllByText("Calculated Impact")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Tier")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Risk")).toHaveLength(1);
    expect(screen.getAllByText("Final Tier")).toHaveLength(1);
  });
});

describe("verifying the tiering calculation results fields for all project types have the correct values", () => {
  test("verify that tiering calculation results fields for a proposal project type have the correct values ", () => {
    render(<ResultsSection project_type={PROJECT_TYPE.PROPOSAL} {...props} />);

    expect(screen.getByTestId("combined_score_proposal")).toHaveValue("10.0");
    expect(screen.getByTestId("calculated_tier_proposal")).toHaveValue("1");
    expect(screen.getByTestId("final_tier_proposal")).toHaveValue("1");
  });

  test("verify that tiering calculation results fields for a program/irad project type have the correct values ", () => {
    render(<ResultsSection project_type={PROJECT_TYPE.PROGRAM} {...props} />);

    expect(screen.getByTestId("calculated_impact_program_irad")).toHaveValue(
      "8.00"
    );
    expect(screen.getByTestId("calculated_tier_program_irad")).toHaveValue("1");
    expect(screen.getByTestId("final_tier_program_irad")).toHaveValue("1");
    expect(screen.getByTestId("calculated_risk_program_irad")).toHaveValue(
      "10.00"
    );
  });
});
