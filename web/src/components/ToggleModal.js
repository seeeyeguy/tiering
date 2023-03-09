import React from "react";
import styled from "styled-components";
import { EqualColumns } from "@pmo-common/react-components";

const ModalHeader = styled.header`
  align-content: center;
  text-align: center;
  p {
    label {
      padding-left: 0.5em;
    }
  }
`;

const ToggleModal = ({
  currentToggle,
  toToggle,
  trueToggleOption,
  falseToggleOption,
  toggleText,
  visible,
  toggleAction,
  buttonCancelAction,
}) => {
  return (
    <>
      <div className={`modal ${visible ? "is-active" : ""}`}>
        <div className="modal-background"></div>
        <div className="modal-card">
          <ModalHeader className="modal-card-head">
            <p className="modal-card-title">
              <label>{toggleText}</label>&nbsp;
            </p>

            <button
              id="togglemodal_cancel_icon"
              className="delete"
              aria-label="close"
              onClick={buttonCancelAction}
              data-testid="toggle_modal_close"
            />
          </ModalHeader>
          <section className="modal-card-body has-text-centered">
            Are you sure you want to toggle {toToggle} to{" "}
            {currentToggle ? falseToggleOption : trueToggleOption}?
          </section>

          <footer className="modal-card-foot">
            <EqualColumns style={{ width: "100%" }}>
              <button
                id="togglemodal_toggle_button"
                className={`button is-fullwidth is-danger`}
                onClick={toggleAction}
                data-testid="toggle_modal_confirm"
              >
                Toggle {toToggle}
              </button>
              {/* Cancel button, simply closes the modal without actually making any API calls */}
              <button
                id="togglemodal_cancel_button"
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

export default ToggleModal;
