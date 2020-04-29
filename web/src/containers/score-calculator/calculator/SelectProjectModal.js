import React from "react";
import styled from "styled-components";
import { EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";

import {
  Select,
  InputField,
  StyledTable,
} from "../../../components/StyledComponents";
import { makeSelectOptions } from "../../../utils/fieldHelpers";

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

const Section = styled.section`
  min-height: 40rem;
`;

const Modal = styled.div`
  min-width: 60rem;
`;

const SelectProjectModal = ({
  visible,
  onRowClick,
  buttonCancelAction,
  bulmaColor = "success",
}) => {
  return (
    <div className={`modal ${visible ? "is-active" : ""}`}>
      <div className="modal-background"></div>
      <Modal className="modal-card">
        <ModalHeader className="modal-card-head">
          <p class="modal-card-title">
            <label>Search for Project</label>
          </p>

          <button
            class="delete"
            aria-label="close"
            onClick={buttonCancelAction}
          />
        </ModalHeader>
        <Section className="modal-card-body">
          {/* Searching Controls */}
          <EqualColumns>
            <Select
              title="Search in Column"
              options={makeSelectOptions([
                "PA Number",
                "Project Name",
                "Calculated Tier",
                "Final Tier",
              ])}
            />
            <InputField title="Search Term" />
          </EqualColumns>
          {/* Results Table */}
          <StyledTable>
            <table class="table">
              <thead>
                <tr>
                  <th>Program Name</th>
                  <th>Calculated Tier</th>
                  <th>Proposed Tier</th>
                  <th>Final Tier</th>
                  <th>Last Editor</th>
                  <th>Last Edit Date</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </StyledTable>
        </Section>
        {/* Instructions for user */}
        <section className="modal-card-body has-text-centered">
          <label className="subtitle is-6">
            Click a row to open that project
          </label>
        </section>
        <footer className="modal-card-foot">
          {/* Cancel button, simply closes the modal without actually making any API calls */}
          <button className="button is-fullwidth" onClick={buttonCancelAction}>
            Cancel
          </button>
        </footer>
      </Modal>
    </div>
  );
};

export default SelectProjectModal;
