import React from "react";
import { BUTTON_STATE } from "../../../components/Button";

const IsActiveToggle = ({
  isActive,
  toggleIsActive,
  toggleState,
  project,
  forceCreateNew,
  ...rest
}) => {
  return (
    <>
      <label className="label">Project State</label>
      <div className="field ">
        {project || forceCreateNew ? (
          toggleState === BUTTON_STATE.PROCESSING ? (
            <button
              className="button is-fullwidth is-loading"
              disabled
              {...rest}
            />
          ) : (
            <button
              className={`button is-fullwidth ${
                isActive ? "is-success" : "is-danger"
              }`}
              onClick={toggleIsActive}
              {...rest}
            >
              <span>{isActive ? "Active" : "Inactive"}</span>
            </button>
          )
        ) : (
          <button className={`button is-fullwidth`} disabled {...rest}>
            <span>No Open Project </span>
          </button>
        )}
      </div>
    </>
  );
};

export default IsActiveToggle;
