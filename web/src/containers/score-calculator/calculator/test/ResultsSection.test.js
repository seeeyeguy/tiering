import React from "react";
import { screen } from "@testing-library/react";
import ResultsSection from "../ResultsSection";
import { PROJECT_TYPE } from "../CostFields";
import { renderWithProvider } from "test/test-utils";
import { useTiering } from "../hooks/useTiering";

jest.mock("../hooks/useTiering");

describe("rendering of tiering calculation results fields for all project types", () => {
  test("renders the all the tiering calculation results fields for a proposal project type ", () => {
    useTiering.mockReturnValue({
      project_type: PROJECT_TYPE.PROPOSAL,
    });

    renderWithProvider(<ResultsSection />);

    expect(screen.getAllByText("Combined Score")).toHaveLength(1);
    expect(screen.getAllByText("User Tier")).toHaveLength(1);
    expect(screen.getAllByText("Final Tier")).toHaveLength(1);
  });

  test("renders the all the tiering calculation results fields for a program project type ", () => {
    useTiering.mockReturnValue({
      project_type: PROJECT_TYPE.PROGRAM,
    });

    renderWithProvider(<ResultsSection />);

    expect(screen.getAllByText("Calculated Impact")).toHaveLength(1);
    expect(screen.getAllByText("User Tier")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Tier")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Risk")).toHaveLength(1);
    expect(screen.getAllByText("Final Tier")).toHaveLength(1);
  });

  test("renders the change in fields when the project type is changed", () => {
    //Start with proposal
    useTiering.mockReturnValue({
      project_type: PROJECT_TYPE.PROPOSAL,
    });
    const { rerender } = renderWithProvider(<ResultsSection />);

    expect(screen.getAllByText("Combined Score")).toHaveLength(1);
    expect(screen.getAllByText("User Tier")).toHaveLength(1);
    expect(screen.getAllByText("Final Tier")).toHaveLength(1);

    //Switch to Program
    useTiering.mockReturnValue({
      project_type: PROJECT_TYPE.PROGRAM,
    });
    rerender(<ResultsSection />);
    expect(screen.getAllByText("Calculated Impact")).toHaveLength(1);
    expect(screen.getAllByText("User Tier")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Tier")).toHaveLength(1);
    expect(screen.getAllByText("Calculated Risk")).toHaveLength(1);
    expect(screen.getAllByText("Final Tier")).toHaveLength(1);
  });
});

describe("verifying the tiering calculation results fields for all project types have the correct values", () => {
  test("verify that tiering calculation results fields for a proposal project type have the correct values ", () => {
    useTiering.mockReturnValue({
      project_type: PROJECT_TYPE.PROPOSAL,
      impact: 8,
      risk: 10,
      calculated_tier: 1,
      final_tier: 1,
      combined_score: 10,
    });

    renderWithProvider(<ResultsSection />);

    expect(screen.getByTestId("combined_score_proposal")).toHaveValue("10.0");
    expect(screen.getByTestId("calculated_tier_proposal")).toHaveValue("1");
    expect(screen.getByTestId("final_tier_proposal")).toHaveValue("1");
  });

  test("verify that tiering calculation results fields for a program project type have the correct values ", () => {
    useTiering.mockReturnValue({
      project_type: PROJECT_TYPE.PROGRAM,
      impact: 8,
      risk: 10,
      calculated_tier: 1,
      final_tier: 1,
    });

    renderWithProvider(<ResultsSection />);

    expect(screen.getByTestId("calculated_impact_program")).toHaveValue("8.00");
    expect(screen.getByTestId("calculated_tier_program")).toHaveValue("1");
    expect(screen.getByTestId("final_tier_program")).toHaveValue("1");
    expect(screen.getByTestId("calculated_risk_program")).toHaveValue("10.00");
  });
});
