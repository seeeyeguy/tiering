import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import DeleteProjectModal from "../DeleteProjectModal";

test("test button actions for the delete project modal", () => {
  const cancelAction = jest.fn();
  const confirmAction = jest.fn();

  render(
    <DeleteProjectModal
      buttonCancelAction={cancelAction}
      deleteProject={confirmAction}
    />
  );

  fireEvent.click(screen.getByTestId("delete_modal_close"));

  fireEvent.click(screen.getByTestId("delete_modal_confirm"));

  expect(cancelAction).toHaveBeenCalledTimes(1);
  expect(confirmAction).toHaveBeenCalledTimes(1);
});
