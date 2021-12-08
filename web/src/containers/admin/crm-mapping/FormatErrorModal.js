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

const FormatErrorList = ({ errMessages }) => {
  const errList = errMessages.split("\n\n");
  let errListPruned = [];
  for (let err of errList) {
    if (err !== "") {
      errListPruned.push(err);
    }
  }
  return (
    <ol>
      {errListPruned.map(errItem => (
        <li>{errItem}</li>
      ))}
    </ol>
  );
};

const FormatErrorModal = ({ visible, errString, buttonOkAction }) => {
  // Escape key closes modal
  const escFunction = React.useCallback(event => {
    if (event.keyCode === 27) {
      buttonOkAction();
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
            <label>Validation Status</label>
          </p>

          <button
            className="delete"
            aria-label="close"
            onClick={buttonOkAction}
            data-testid="format_err_modal_cancel"
          />
        </ModalHeader>
        {/* Instructions for user */}
        <section className="modal-card-body has-text-centered">
          {errString === "" ? (
            <label className="subtitle is-5">
              The uploaded CRM-Tiering Mapping Excel file is formatted correctly.
            </label>
          ) : (
            <label className="subtitle is-5">
              The uploaded CRM-Tiering Mapping Excel file is not formatted correctly.
              <br />
              The following errors were found:
              <br />
              <FormatErrorList errMessages={errString} />
              <p className="modal-card-title">
                <TextEmphasis
                  style={{
                    color: "var(--color-vibrant-red)",
                  }}
                >
                  Warning: No changes will be applied to the Tiering database.
                </TextEmphasis>
              </p>
            </label>
          )}
        </section>
        <footer className="modal-card-foot">
          <div className="columns" style={{ width: "100%" }}>
            <button
              className="button is-fullwidth"
              onClick={buttonOkAction}
              data-testid="format_error_modal_ok"
            >
              OK
            </button>
          </div>
        </footer>
      </Modal>
    </div>
  );
};

export default FormatErrorModal;
