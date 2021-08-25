import React from "react";
import { fireEvent, screen, waitForElementToBeRemoved } from "@testing-library/react";
import { renderWithProvider } from "test/utils";
import { setupServer } from "msw/node";
import Calculator from "../Calculator";
import { handlers } from "./mocks/handlers";

export const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterAll(() => server.close());

it("loads project when search modal row selected", async () => {
  renderWithProvider(<Calculator project_id="" />);
  const row = screen.getAllByRole("row").pop();
  fireEvent.click(row);
  await waitForElementToBeRemoved(row);
});
