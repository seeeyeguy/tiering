import React from "react";
import styled from "styled-components";

import { Select, InputField } from "../../../components/StyledComponents";
import { PROJECT_TYPE } from "./CostFields";
import * as API from "./api";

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

const CreateNewProjectModal = ({
  visible,
  buttonCancelAction,
  initializeNewProject,
  loadProjectByNameAndPAOrCrm,
  switchToSearchAction,
  projectType,
  onChangeProjectType,
}) => {
  const [projectName, setProjectName] = React.useState("");
  const [paNumber, setPaNumber] = React.useState("");
  const [crmId, setCrmId] = React.useState("");
  const [createClickable, setCreateClickable] = React.useState(false);
  const [showRedirectButton, setShowRedirectButton] = React.useState(false);
  const [warningText, setWarningText] = React.useState("");

  // Escape key closes modal
  const escFunction = React.useCallback(event => {
    if (event.keyCode === 27) {
      buttonCancelAction();
    }
  }, []);

  // Function to set error messages for when paNumber, projectName,
  // or crmId is null or an empty string so we don't hit the endpoint.
  function checkForEmptyFields() {
    let retVal = false;
    if (
      (projectType === PROJECT_TYPE.PROGRAM ||
        projectType === PROJECT_TYPE.IRAD) &&
      (!paNumber ||
        !projectName ||
        paNumber.trim() === "" ||
        projectName.trim() === "")
    ) {
      setWarningText("Error: Neither name nor PA may be blank!");
      retVal = true;
    } else if (
      projectType === PROJECT_TYPE.PROPOSAL &&
      (!crmId || crmId.trim() === "")
    ) {
      setWarningText("Error: CRM ID cannot be blank!");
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
    !checkForEmptyFields()
      ? projectType === PROJECT_TYPE.PROPOSAL
        ? API.validatePartialProposalProject({
            opportunity_id: crmId,
          }).then(resp => {
            setShowRedirectButton(false);
            if (resp.status === 200) {
              setCreateClickable(true);
              setWarningText("");
            } else if (resp.status === 409) {
              // Case user wants to create something that already exists.
              setCreateClickable(false);
              setWarningText(`Error: ${resp.data}`);
              // Also need to display button to open existing project
              setShowRedirectButton(true);
            } else {
              setCreateClickable(false);
              setWarningText(`Error: ${resp.data}`);
            }
          })
        : API.validatePartialProject({
            proj_description: projectName,
            pa_number: paNumber,
          }).then(resp => {
            setShowRedirectButton(false);
            if (resp.status === 200) {
              setCreateClickable(true);
              setWarningText("");
            } else if (resp.status === 300) {
              // Case PA or Name already in use, but not in this combo.
              // Confirm but allow.
              setCreateClickable(true);
              setWarningText(`Warning: ${resp.data}`);
            } else if (resp.status === 409) {
              // Case user wants to create something that already exists.
              setCreateClickable(false);
              setWarningText(`Error: ${resp.data}`);
              // Also need to display button to open existing project
              setShowRedirectButton(true);
            } else {
              setCreateClickable(false);
              setWarningText(`Error: ${resp.data}`);
            }
          })
      : setCreateClickable(false);
  }, [projectName, paNumber, crmId, projectType]);

  return (
    <div className={`modal ${visible ? "is-active" : ""}`}>
      <div className="modal-background" />
      <Modal className="modal-card">
        <ModalHeader className="modal-card-head">
          <p className="modal-card-title">
            <label>Create New Project</label>
          </p>

          <button
            className="delete"
            aria-label="close"
            onClick={buttonCancelAction}
            data-testid="create_project_modal_cancel_icon"
          />
        </ModalHeader>
        <section className="modal-card-body">
          <Select
            isClearable={false}
            title="Project Type"
            debounce={true}
            value={
              projectType === PROJECT_TYPE.PROGRAM
                ? { label: "Program", value: PROJECT_TYPE.PROGRAM }
                : projectType === PROJECT_TYPE.IRAD
                ? { label: "IR&D", value: PROJECT_TYPE.IRAD }
                : { label: "Proposal", value: PROJECT_TYPE.PROPOSAL }
            }
            onChange={onChangeProjectType}
            options={[
              { label: "Program", value: PROJECT_TYPE.PROGRAM },
              { label: "IR&D", value: PROJECT_TYPE.IRAD },
              { label: "Proposal", value: PROJECT_TYPE.PROPOSAL },
            ]}
          />
          {projectType === PROJECT_TYPE.PROPOSAL ? (
            <div
              className="column"
              style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}
            >
              <InputField
                title="CRM ID"
                debounce={true}
                value={crmId}
                onChange={e => setCrmId(e.target.value)}
                data-testid="create_project_modal_crm_id"
              />
            </div>
          ) : (
            <div
              className="column"
              style={{ paddingLeft: 0, paddingTop: 0, paddingRight: 0 }}
            >
              <InputField
                title="Project Name"
                debounce={true}
                value={projectName}
                onChange={e => setProjectName(e.target.value)}
                data-testid="create_project_modal_project_name"
              />
              <InputField
                title="PA Number"
                debounce={true}
                value={paNumber}
                onChange={e => setPaNumber(e.target.value)}
                data-testid="create_project_modal_pa_number"
              />
            </div>
          )}
        </section>
        <section className="modal-card-body has-text-centered">
          {warningText ? (
            <div className="is-fullwidth has-text-centered">
              <TextEmphasis>{warningText}</TextEmphasis>
            </div>
          ) : null}
          <Link
            className="subtitle is-6"
            onClick={switchToSearchAction}
            data-testid="create_project_modal_switch_to_search"
          >
            Click here to Search Projects instead
          </Link>
        </section>
        <footer className="modal-card-foot">
          {/* Cancel button, simply closes the modal without actually making any API calls */}

          <div className="columns" style={{ width: "100%" }}>
            <div className="column is-6">
              <button
                className="button is-fullwidth"
                onClick={buttonCancelAction}
                data-testid="create_project_modal_cancel"
              >
                Cancel
              </button>
            </div>
            <div className="column is-6">
              {showRedirectButton ? (
                <button
                  className="button is-fullwidth is-success"
                  onClick={() => {
                    loadProjectByNameAndPAOrCrm(projectName, paNumber, crmId);
                    buttonCancelAction();
                  }}
                >
                  Open Existing Project
                </button>
              ) : (
                <button
                  className="button is-fullwidth is-info"
                  onClick={() => {
                    initializeNewProject(
                      projectName,
                      paNumber,
                      projectType,
                      crmId
                    );
                    buttonCancelAction();
                    setProjectName("");
                    setPaNumber("");
                    setCrmId("");
                    // eslint-disable-next-line no-restricted-globals
                    history.pushState(
                      { project_id: null },
                      "Tiering",
                      `/score-calculator/`
                    );
                  }}
                  data-testid="create_project_modal_confirm"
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

export default CreateNewProjectModal;
