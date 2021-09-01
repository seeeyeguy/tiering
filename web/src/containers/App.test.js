import React from "react";
import { renderWithProvider } from "test/test-utils";
import App from "./App";

it("renders without crashing", () => {
  renderWithProvider(<App />);
});
