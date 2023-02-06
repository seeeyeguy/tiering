import React from "react";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithProvider } from "test/test-utils";
import Calculator from "containers/score-calculator/calculator/Calculator";

it("loads project data", async () => {
  renderWithProvider(<Calculator project_id={1} />);
  await waitFor(() =>
    expect(screen.getByTestId("projectinfo_project_name")).toHaveValue(
      "Risk Assessment"
    )
  );
});

it("disables button when PA Number is empty", async () => {
  renderWithProvider(<Calculator project_id={1} />);
  await waitFor(() =>
    expect(screen.getByTestId("projectinfo_project_name")).toHaveValue(
      "Risk Assessment"
    )
  );

  const saveButton = screen.getByText(/save all fields/i);
  expect(saveButton).not.toHaveAttribute("disabled");
  const paNumber = screen.getByTestId("projectinfo_pa_number");
  fireEvent.change(paNumber, { target: { value: "" } });
  await waitFor(() => expect(saveButton).toHaveAttribute("disabled"));
});
