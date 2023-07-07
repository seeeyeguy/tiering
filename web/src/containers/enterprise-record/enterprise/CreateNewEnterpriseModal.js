import React from "react";
import styled from "styled-components";

import { InputField } from "components/StyledComponents";
import * as API from "containers/enterprise-record/enterprise/api.js";

const ModalHeader = styled.header`
  align-content: center;
  text-align: center;
  p {
    padding-left: 0.5em;
  }
`;

const TextEmphasis = styled.label`
  text-decoration: underline;
  text-decoration-color: var(--color-vibrant-red);
  font-weight: bold;
  font-size: 2em;
`;

const Modal = styled.div`
  min-width: 45rem;
`;

const Link = styled.a`
  color: var(--color-data-blue-darker) !important;
  &:hover {
    color: var(--color-data-blue) !important;
    text-decoration: underline;
  }
`;

const CreateNewEnterpriseModal = ({
  recordEtrName,
  etrNameSaveSuccess,
  visible,
  buttonCancelAction,
  initializeNewEtr,
  loadExistingEtr,
  switchToSearchAction,
  setEtrDeleted,
  setDisableSaveAfterDelete,
}) => {
  const [etrName, setEtrName] = React.useState("");
  const [createClickable, setCreateClickable] = React.useState(false);
  const [showRedirectButton, setShowRedirectButton] = React.useState(false);
  const [warningText, setWarningText] = React.useState("");

  function resetModalFields() {
    setEtrName("");
  }

  // Escape key closes modal
  const escFunction = React.useCallback(event => {
    if (event.keyCode === 27) {
      buttonCancelAction();
      resetModalFields();
    }
  }, []);

  // Function to set error messages for when etrName is null, an empty string,
  // or failed to save, so we don't hit the endpoint.
  function checkForEmptyOrExistingFields() {
    let retVal = false;
    if (!etrNameSaveSuccess && !etrName) {
      setWarningText(
        `Error: Cannot save, another Enterprise Record with current Enterprise Name 
        '${recordEtrName}' already exists.`
      );
      setShowRedirectButton(true);
      retVal = true;
    } else if (!etrName || etrName.trim() === "") {
      setWarningText("Error: Enterprise Name cannot be blank!");
      setShowRedirectButton(false);
      retVal = true;
    }
    return retVal;
  }

  React.useEffect(() => {
    document.addEventListener("keydown", escFunction, false);

    return () => {
      document.removeEventListener("keydown", escFunction, false);
    };
  }, []);

  // Hook to update message to user/available actions.
  React.useEffect(() => {
    !checkForEmptyOrExistingFields()
      ? API.validatePartialEtr(etrName).then(resp => {
          setShowRedirectButton(false);
          if (resp.status === 200) {
            setCreateClickable(true);
            setWarningText("");
          } else if (resp.status === 409) {
            // Case user wants to create a record that already exists.
            setCreateClickable(false);
            setWarningText(`Error: ${resp.data}`);
            // Also need to display button to open an existing Enterprise Record.
            setShowRedirectButton(true);
          } else {
            setCreateClickable(false);
            setWarningText(`Error: ${resp.data}`);
          }
        })
      : setCreateClickable(false);
  }, [etrName, etrNameSaveSuccess]);

  return (
    <div className={`modal ${visible ? "is-active" : ""}`}>
      <div className="modal-background" />
      <Modal className="modal-card">
        <ModalHeader className="modal-card-head">
          <p className="modal-card-title">Create New Enterprise Record</p>

          <button
            id="createenterprisemodal_cancel_icon"
            type="button"
            className="delete"
            aria-label="close"
            onClick={() => {
              buttonCancelAction();
              resetModalFields();
            }}
            data-testid="create_enterprise_modal_cancel_icon"
          />
        </ModalHeader>
        <section className="modal-card-body">
          <div
            className="column"
            style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}
          >
            <InputField
              id="createenterprisemodal_enterprise_name"
              title="Enterprise Name"
              value={etrName}
              onChange={e => setEtrName(e.target.value)}
              data-testid="create_enterprise_modal_enterprise_name"
              debounce
            />
          </div>
        </section>
        <section className="modal-card-body has-text-centered">
          {warningText ? (
            <div className="is-fullwidth has-text-centered">
              <TextEmphasis>{warningText}</TextEmphasis>
            </div>
          ) : null}
          <Link
            id="createenterprisemodal_switch_to_search"
            className="subtitle is-6"
            onClick={switchToSearchAction}
            data-testid="create_enterprise_modal_switch_to_search"
          >
            Click here to Search Enterprise Records instead
          </Link>
        </section>
        <footer className="modal-card-foot">
          {/* Cancel button, simply closes the modal without actually making any API calls */}

          <div className="columns" style={{ width: "100%" }}>
            <div className="column is-6">
              <button
                id="createenterprisemodal_cancel_button"
                className="button is-fullwidth"
                onClick={() => {
                  buttonCancelAction();
                  resetModalFields();
                }}
                data-testid="create_enterprise_modal_cancel"
              >
                Cancel
              </button>
            </div>
            <div className="column is-6">
              {showRedirectButton ? (
                <button
                  id="createenterprisemodal_open_existing_enterprise"
                  className="button is-fullwidth is-success"
                  onClick={() => {
                    API.getEtrId(etrName, recordEtrName).then(resp => {
                      setShowRedirectButton(false);
                      loadExistingEtr(resp);
                    });
                    buttonCancelAction();
                    resetModalFields();
                  }}
                >
                  Open Existing Enterprise Record
                </button>
              ) : (
                <button
                  id="createenterprisemodal_create_button"
                  className="button is-fullwidth is-info"
                  onClick={() => {
                    setEtrDeleted(false);
                    setDisableSaveAfterDelete(false);
                    initializeNewEtr(etrName);
                    buttonCancelAction();
                    resetModalFields();
                    // eslint-disable-next-line no-restricted-globals
                    history.pushState({ etr_id: null }, "Tiering", `/enterprise/`);
                  }}
                  data-testid="create_enterprise_modal_confirm"
                  disabled={!createClickable}
                >
                  Create
                </button>
              )}
            </div>
          </div>
        </footer>
      </Modal>
    </div>
  );
};

export default CreateNewEnterpriseModal;
