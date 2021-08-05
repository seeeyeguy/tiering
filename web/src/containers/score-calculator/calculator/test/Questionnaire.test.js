import React from "react";
import { render, screen } from "@testing-library/react";
import Questionnaire from "../Questionnaire";
import { PROJECT_TYPE } from "../CostFields";

test("render the switching betweeen project status and proposal project status componentns", () => {
  // Start with a program project type
  const { rerender } = render(
    <Questionnaire project_type={PROJECT_TYPE.PROGRAM} project={{ id: 1 }} />
  );

  expect(screen.getAllByText("Project Status")).toHaveLength(1);

  // Switch to a proposal project type
  rerender(
    <Questionnaire project_type={PROJECT_TYPE.PROPOSAL} project={{ id: 1 }} />
  );
  expect(screen.getAllByText("Proposal Project Status")).toHaveLength(1);
});
