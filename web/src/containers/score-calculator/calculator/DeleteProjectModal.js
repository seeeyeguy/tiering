import React from "react";
import styled from "styled-components";
import { EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";

const ModalHeader = styled.header`
  align-content: center;
  text-align: center;
  p {
    label {
      padding-left: 0.5em;
    }
  }
`;

const TextEmphasis = styled.label`
  text-decoration: underline;
  text-decoration-color: var(--color-vibrant-red);
  font-weight: bold;
`;

const WarningModal = ({
  projectName,
  visible,
  deleteProject,
  buttonCancelAction,
  bulmaColor = "danger",
}) => {
  return (
    <>
      <div className={`modal ${visible ? "is-active" : ""}`}>
        <div className="modal-background"></div>
        <div className="modal-card">
          <ModalHeader className="modal-card-head">
            <p className="modal-card-title">
              <FontAwesomeIcon
                className={`has-text-${bulmaColor}`}
                style={{ fontSize: "0.8em" }}
                icon={faExclamationTriangle}
              />
              <label>Really Delete Project?</label>&nbsp;
              <FontAwesomeIcon
                className={`has-text-${bulmaColor}`}
                style={{ fontSize: "0.8em" }}
                icon={faExclamationTriangle}
              />
            </p>

            <button
              id="deleteprojectmodal_cancel_icon"
              className="delete"
              aria-label="close"
              onClick={buttonCancelAction}
              data-testid="delete_modal_close"
            />
          </ModalHeader>
          <section className="modal-card-body has-text-centered">
            This action is <TextEmphasis>irreversible</TextEmphasis>. Do you really want
            to delete {projectName}?
          </section>

          <footer className="modal-card-foot">
            <EqualColumns style={{ width: "100%" }}>
              <button
                id="deleteprojectmodal_delete_button"
                className={`button is-fullwidth is-${bulmaColor}`}
                onClick={deleteProject}
                data-testid="delete_modal_confirm"
              >
                Delete {projectName}
              </button>
              {/* Cancel button, simply closes the modal without actually making any API calls */}
              <button
                id="deleleprojectmodal_cancel_button"
                className="button is-fullwidth"
                onClick={buttonCancelAction}
              >
                Cancel
              </button>
            </EqualColumns>
          </footer>
        </div>
      </div>
    </>
  );
};

export default WarningModal;
