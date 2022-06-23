import React from "react";
import styled from "styled-components";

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

const Modal = styled.div`
  min-width: 60rem;
`;

const SelectSaveActionModal = ({
  visible,
  newName,
  oldName,
  buttonCancelAction,
  buttonSaveAction,
  buttonCreateAction,
}) => {
  // Escape key closes modal
  const escFunction = React.useCallback(event => {
    if (event.keyCode === 27) {
      buttonCancelAction();
    }
  }, []);

  React.useEffect(() => {
    document.addEventListener("keydown", escFunction, false);

    return () => {
      document.removeEventListener("keydown", escFunction, false);
    };
  }, []);

  return (
    <div className={`modal ${visible ? "is-active" : ""}`}>
      <div className="modal-background"></div>
      <Modal className="modal-card">
        <ModalHeader className="modal-card-head">
          <p className="modal-card-title">
            <label>Clarify Desired Action</label>
          </p>

          <button
            id="selectsavemodal_cancel_icon"
            className="delete"
            aria-label="close"
            onClick={buttonCancelAction}
            data-testid="select_save_modal_cancel"
          />
        </ModalHeader>
        {/* Instructions for user */}
        <section className="modal-card-body has-text-centered">
          <label className="subtitle is-5">
            Are you trying to rename <TextEmphasis>{oldName}</TextEmphasis> to{" "}
            <TextEmphasis>{newName}</TextEmphasis>, <br />
            or do you want to create a new project named{" "}
            <TextEmphasis>{newName}</TextEmphasis>?
            <br />
            <br />
            <p className="modal-card-title">
              <TextEmphasis
                style={{
                  color: "var(--color-vibrant-red)",
                }}
              >
                Warning: This operation is irreversible.
              </TextEmphasis>
            </p>
          </label>
        </section>
        <footer className="modal-card-foot">
          <div className="columns" style={{ width: "100%" }}>
            <div className="column is-6">
              <button
                id="selectsavemodal_rename_button"
                className="button is-fullwidth is-warning"
                onClick={buttonSaveAction}
                data-testid="select_save_modal_save"
              >
                Rename
              </button>
            </div>
            <div className="column is-6">
              <button
                id="selectsavemodal_create_button"
                className="button is-fullwidth is-info"
                onClick={buttonCreateAction}
                data-testid="select_save_modal_create"
              >
                Create New
              </button>
            </div>
          </div>
        </footer>
      </Modal>
    </div>
  );
};

export default SelectSaveActionModal;
