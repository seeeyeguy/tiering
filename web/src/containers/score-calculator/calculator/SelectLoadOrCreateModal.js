import React from "react";
import styled from "styled-components";
import moment from "moment";
import { EqualColumns } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faPlus } from "@fortawesome/free-solid-svg-icons";

import {
  Select,
  InputField,
  StyledTable,
} from "../../../components/StyledComponents";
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

const Section = styled.section`
  min-height: 40rem;
`;

const Modal = styled.div`
  min-width: 60rem;
`;

const Button = styled.button`
  font-size: 1.25em !important;
`;

const SelectLoadOrCreateModal = ({
  visible,
  actionCancel,
  actionNewProjectModal,
  actionSearchProjectsModal,
}) => {
  // Escape key closes modal
  const escFunction = React.useCallback(event => {
    if (event.keyCode === 27) {
      actionCancel();
    }
  }, []);

  React.useEffect(() => {
    document.addEventListener("keydown", escFunction, false);

    return () => {
      document.removeEventListener("keydown", escFunction, false);
    };
  }, []);

  return (
    <div
      className={`modal ${visible ? "is-active" : ""}`}
      style={{ paddingBottom: "20%" }}
    >
      <div className="modal-background"></div>
      <Modal className="modal-card">
        <ModalHeader className="modal-card-head">
          <p class="modal-card-title">
            <label>Welcome to Tiering!</label>
          </p>

          <button class="delete" aria-label="close" onClick={actionCancel} />
        </ModalHeader>
        <section className="modal-card-body">
          {/* Searching Controls */}
          <EqualColumns>
            <Button
              className="button is-warning is-fullwidth"
              onClick={() => {
                actionNewProjectModal();
                actionCancel();
              }}
            >
              Create New Project&nbsp;&nbsp; <FontAwesomeIcon icon={faPlus} />
            </Button>
            <Button
              className="button is-primary is-fullwidth"
              onClick={() => {
                actionSearchProjectsModal();
                actionCancel();
              }}
            >
              Search Projects&nbsp;&nbsp; <FontAwesomeIcon icon={faSearch} />
            </Button>
          </EqualColumns>
        </section>
      </Modal>
    </div>
  );
};

export default SelectLoadOrCreateModal;
