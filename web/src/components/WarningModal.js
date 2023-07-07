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
  toDelete,
  warningText,
  visible,
  deleteAction,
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
              <label>{warningText}</label>&nbsp;
              <FontAwesomeIcon
                className={`has-text-${bulmaColor}`}
                style={{ fontSize: "0.8em" }}
                icon={faExclamationTriangle}
              />
            </p>

            <button
              id="delete_modal_close"
              className="delete"
              aria-label="close"
              onClick={buttonCancelAction}
              data-testid="delete_modal_close"
            />
          </ModalHeader>
          <section className="modal-card-body has-text-centered">
            This action is <TextEmphasis>irreversible</TextEmphasis>. Do you really want
            to delete {toDelete}?
          </section>

          <footer className="modal-card-foot">
            <EqualColumns style={{ width: "100%" }}>
              <button
                id="delete_modal_confirm"
                className={`button is-fullwidth is-${bulmaColor}`}
                onClick={deleteAction}
                data-testid="delete_modal_confirm"
              >
                Delete {toDelete}
              </button>
              {/* Cancel button, simply closes the modal without actually making any API calls */}
              <button
                id="delete_modal_cancel"
                className="button is-fullwidth"
                onClick={buttonCancelAction}
                data-testid="delete_modal_cancel"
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
