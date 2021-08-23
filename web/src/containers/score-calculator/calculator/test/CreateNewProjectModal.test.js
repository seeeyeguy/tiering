import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import CreateNewProjectModal from "../CreateNewProjectModal";
import { PROJECT_TYPE } from "../CostFields";

test("render correct input fields in create new project modal, depending on the project type", () => {
  //Start with Proposal
  const { rerender } = render(
    <CreateNewProjectModal projectType={PROJECT_TYPE.PROPOSAL} />
  );

  expect(screen.getAllByTestId("create_project_modal_crm_id")).toHaveLength(1);

  //Switch to Program
  rerender(<CreateNewProjectModal projectType={PROJECT_TYPE.PROGRAM} />);
  expect(
    screen.getAllByTestId("create_project_modal_project_name")
  ).toHaveLength(1);
  expect(screen.getAllByTestId("create_project_modal_pa_number")).toHaveLength(
    1
  );
});

test("test button actions for the create new project modal", () => {
  const cancelAction = jest.fn();
  const switchToSearchAction = jest.fn();

  render(
    <CreateNewProjectModal
      projectType={PROJECT_TYPE.PROPOSAL}
      buttonCancelAction={cancelAction}
      switchToSearchAction={switchToSearchAction}
    />
  );

  fireEvent.click(screen.getByTestId("create_project_modal_cancel_icon"));
  expect(cancelAction).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByTestId("create_project_modal_cancel"));
  expect(cancelAction).toHaveBeenCalledTimes(2);

  fireEvent.click(screen.getByTestId("create_project_modal_switch_to_search"));
  expect(switchToSearchAction).toHaveBeenCalledTimes(1);
});
