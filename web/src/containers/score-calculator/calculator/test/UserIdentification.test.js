import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import UserIdentification from "../UserIdentification";

const props = {
  project: 1,
  user: "TestUser@L3Harris.com",
  userOnChange: jest.fn(),
  lastEditor: "TestUser@L3Harris.com",
  lastEditedAt: "2020-01-01",
};

describe("rendering of user identification field", () => {
  test("render of user identification fields", () => {
    render(<UserIdentification {...props} />);

    expect(screen.getAllByTestId("user_input_field")).toHaveLength(1);
    expect(screen.getAllByTestId("user_editor_field")).toHaveLength(1);
  });

  test("render of user indentification field values", () => {
    render(<UserIdentification {...props} />);

    expect(screen.getByTestId("user_input_field")).toHaveValue(
      "TestUser@L3Harris.com"
    );

    expect(
      screen.getByTestId("user_editor_field").firstChild.textContent
    ).toEqual('Last edited by "TestUser@L3Harris.com" 01/01/2020');
  });
});
