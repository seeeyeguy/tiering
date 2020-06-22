import React from "react";
import styled from "styled-components";
import moment from "moment";

import { InputField } from "../../../components/StyledComponents";
import { makeSelectOptions } from "../../../utils/fieldHelpers";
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
`;

const Modal = styled.div`
  min-width: 60rem;
`;

const varNamesToHumanLegible = {
  pa_number: "PA Number",
  proj_description: "Project Name",
  calculated_tier: "Calculated Tier",
  final_tier: "Final Tier",
  last_edited_by: "Last Edited By",
};

const selectOptions = Object.keys(varNamesToHumanLegible).map(key => ({
  label: varNamesToHumanLegible[key],
  value: key,
}));

const CreateNewProjectModal = ({
  visible,
  projectName,
  setProjectName,
  buttonCancelAction,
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
          <p class="modal-card-title">
            <label>Create New Project</label>
          </p>

          <button
            class="delete"
            aria-label="close"
            onClick={buttonCancelAction}
          />
        </ModalHeader>
        <section
          className="modal-card-body has-text-centered"
          style={{ paddingTop: 0 }}
        >
          <InputField
            title="Project Name"
            debounce={true}
            value={projectName}
            onChange={setProjectName}
          />
        </section>
        <footer className="modal-card-foot">
          {/* Cancel button, simply closes the modal without actually making any API calls */}

          <div className="columns" style={{ width: "100%" }}>
            <div className="column is-6">
              <button
                className="button is-fullwidth"
                onClick={buttonCancelAction}
              >
                Cancel
              </button>
            </div>
            <div className="column is-6">
              <button
                className="button is-fullwidth is-info"
                onClick={buttonCreateAction}
              >
                Create
              </button>
            </div>
          </div>
        </footer>
      </Modal>
    </div>
  );
};

export default CreateNewProjectModal;
