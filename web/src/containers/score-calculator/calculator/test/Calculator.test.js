import React from "react";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { setupServer } from "msw/node";
import { renderWithProvider } from "test/utils";
import Calculator from "../Calculator";
import { handlers } from "./mocks/handlers";

export const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

it("loads project data", async () => {
  renderWithProvider(<Calculator project_id={1} />);
  await waitFor(() =>
    expect(screen.getByTestId("projectinfo_project_name")).toHaveValue("Tiering")
  );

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
