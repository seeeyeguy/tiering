import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import SelectSaveActionModal from "../SelectSaveActionModal";

test("test button actions for the select save action modal", () => {
  const cancelAction = jest.fn();
  const createAction = jest.fn();
  const saveAction = jest.fn();

  render(
    <SelectSaveActionModal
      buttonCancelAction={cancelAction}
      buttonCreateAction={createAction}
      buttonSaveAction={saveAction}
    />
  );

  fireEvent.click(screen.getByTestId("select_save_modal_cancel"));
  fireEvent.click(screen.getByTestId("select_save_modal_create"));
  fireEvent.click(screen.getByTestId("select_save_modal_save"));

  expect(cancelAction).toHaveBeenCalledTimes(1);
  expect(createAction).toHaveBeenCalledTimes(1);
  expect(saveAction).toHaveBeenCalledTimes(1);
});
