import React from "react";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithProvider } from "test/test-utils";
import Calculator from "../Calculator";

it("loads project data", async () => {
  renderWithProvider(<Calculator project_id={1} />);
  await waitFor(() =>
    expect(screen.getByTestId("projectinfo_project_name")).toHaveValue("Tiering")
  );
});

it("disables button when cost field is empty", async () => {
  renderWithProvider(<Calculator project_id={1} />);
  await waitFor(() =>
    expect(screen.getByTestId("projectinfo_project_name")).toHaveValue("Tiering")
  );

  const saveButton = screen.getByText(/save to database/i);
  expect(saveButton).not.toHaveAttribute("disabled");
  const costField = screen.getByTestId("irad_cost_field");
  fireEvent.change(costField, { target: { value: "" } });
  await waitFor(() => expect(saveButton).toHaveAttribute("disabled"));
});
