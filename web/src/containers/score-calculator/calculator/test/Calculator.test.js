import React from "react";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithProvider } from "test/test-utils";
import Calculator from "../Calculator";

it("loads project data", async () => {
  renderWithProvider(<Calculator project_id={1} />);
  await waitFor(() =>
    expect(screen.getByTestId("projectinfo_project_name")).toHaveValue("Tiering")
  );

  // Only work around I could find for the select fields.
  /* eslint-disable testing-library/no-node-access */
  const selector = "[class*=singleValue]";
  const contractType = screen
    .getByText(/contract type/i)
    .nextElementSibling.querySelector(selector);
  expect(contractType).toHaveTextContent(/fixed price/i);

  const customer = screen
    .getByText(/customer/i)
    .nextElementSibling.querySelector(selector);
  expect(customer).toHaveTextContent(/fairly reasonable/i);

  const schedule = screen
    .getByText(/schedule/i)
    .nextElementSibling.querySelector(selector);
  expect(schedule).toHaveTextContent(/no slack/i);
  /* eslint- testing-library/no-node-access */

  expect(screen.getByTestId(/calculated_impact_program_irad/i)).toHaveValue("0.50");
  expect(screen.getByTestId(/calculated_risk_program_irad/i)).toHaveValue("10.00");
  expect(screen.getByTestId(/calculated_tier_program_irad/i)).toHaveValue("3");
  expect(screen.getByTestId(/final_tier_program_irad/i)).toHaveValue("3");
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
