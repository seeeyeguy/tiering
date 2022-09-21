import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock, faLockOpen } from "@fortawesome/free-solid-svg-icons";

import { BUTTON_STATE } from "../../../components/Button";

const IsActiveToggle = ({
  isActive,
  toggleIsActive,
  toggleState,
  project,
  forceCreateNew,
  disableButton,
  projectType,
  ...rest
}) => {
  return (
    <>
      <label className="label">
        Project State{" "}
        {projectType === "Proposal" ? (
          project ? (
            disableButton ? (
              <FontAwesomeIcon
                icon={faLock}
                title="Proposal Project"
              />
            ) : (
                <></>
              )
          ) : (
              <></>
            )
        ) : (
            project ? (
              disableButton ? (
                <FontAwesomeIcon
                  icon={faLock}
                  title="Activity Status supplied by CRM or PMEO Metadata"
                />
              ) : (
                  <FontAwesomeIcon
                    icon={faLockOpen}
                    title="Status not found in CRM or PMEO Metadata, please supply Project State manually"
                  />
                )
            ) : (
                <></>
              )
          )}
      </label>
      <div className="field ">
        {project || forceCreateNew ? (
          toggleState === BUTTON_STATE.PROCESSING ? (
            <button className="button is-fullwidth is-loading" {...rest} />
          ) : (
              <button
                className={`button is-fullwidth ${isActive ? "is-success" : "is-danger"
                  }`}
                onClick={toggleIsActive}
                disabled={disableButton}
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
