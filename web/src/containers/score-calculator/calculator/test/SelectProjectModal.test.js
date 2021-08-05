import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import SelectProjectModal from "../SelectProjectModal";

test("render input fields, project table and buttons in search project modal", () => {
  render(<SelectProjectModal />);

  expect(screen.getAllByTestId("select_project_modal_term")).toHaveLength(1);
  expect(screen.getAllByTestId("select_project_modal_filter")).toHaveLength(1);
  expect(screen.getAllByTestId("select_project_modal_table")).toHaveLength(1);
  expect(
    screen.getAllByTestId("select_project_modal_cancel_icon")
  ).toHaveLength(1);
  expect(screen.getAllByTestId("select_project_modal_cancel")).toHaveLength(1);
  expect(screen.getAllByTestId("select_project_modal_search")).toHaveLength(1);
  expect(screen.getAllByTestId("select_project_modal_switch")).toHaveLength(1);
});

test("test button actions for the select new project modal", () => {
  const cancelAction = jest.fn();
  const switchToCreateAction = jest.fn();

  render(
    <SelectProjectModal
      buttonCancelAction={cancelAction}
      switchToCreateAction={switchToCreateAction}
    />
  );

  fireEvent.click(screen.getByTestId("select_project_modal_cancel_icon"));
  expect(cancelAction).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByTestId("select_project_modal_cancel"));
  expect(cancelAction).toHaveBeenCalledTimes(2);

  fireEvent.click(screen.getByTestId("select_project_modal_switch"));
  expect(switchToCreateAction).toHaveBeenCalledTimes(1);
});
