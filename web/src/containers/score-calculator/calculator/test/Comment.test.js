import React from "react";
import { render, screen } from "@testing-library/react";
import Comment from "../Comment";

describe("render the project comment box and its values", () => {
  test("render the project comment box", () => {
    render(<Comment />);
    expect(screen.getAllByTestId("project_comment_box")).toHaveLength(1);
  });
  test("render the project comment box and the value assigned to it", () => {
    render(<Comment comments="Test Comments" />);

    expect(screen.getByTestId("project_comment_box")).toHaveValue(
      "Test Comments"
    );
  });
});
