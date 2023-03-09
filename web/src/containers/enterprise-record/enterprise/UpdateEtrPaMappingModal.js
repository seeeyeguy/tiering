import React from "react";
import styled from "styled-components";

import { useGetPMEODataQuery } from "services/api";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit } from "@fortawesome/free-solid-svg-icons";
import { Select, InputField } from "components/StyledComponents";
import { EqualColumns } from "@pmo-common/react-components";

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
  min-width: 65rem;
  min-length: 65rem;
`;

const bulmaColor = "warning";

export function UpdateEtrPaMappingModal({
  mappingId,
  etrNumber,
  paNumber,
  programName,
  programInTiering,
  visible,
  updateAction,
  buttonCancelAction,
}) {
  const [modalPaNumber, setModalPaNumber] = React.useState(paNumber);
  const [modalProgramName, setModalProgramName] = React.useState("");
  const [modalProgramInTiering, setModalProgramInTiering] = React.useState(
    programInTiering
  );
  const [errorText, setErrorText] = React.useState("");
  const [disableUpdateButton, setDisableUpdateButton] = React.useState(false);
  const { data: modalPmeoData } = useGetPMEODataQuery({ pa_number: modalPaNumber });
  const [modalPayloadProgramName, setModalPayloadProgramName] = React.useState("");

  React.useEffect(() => {
    setModalProgramName("");
    if (modalPaNumber) {
      setModalPayloadProgramName(modalPmeoData?.project_name);
    }
  }, [modalPmeoData]);

  React.useEffect(() => {
    setModalProgramName(modalPayloadProgramName || "");
  }, [modalPayloadProgramName]);

  React.useEffect(() => {
    if (paNumber !== modalPaNumber && programName !== modalProgramName) {
      API.validateDuplicateEtrPaMapping(modalPaNumber).then(data => {
        if (modalPaNumber) {
          if (!data.etrNumber) {
            setDisableUpdateButton(false);
            setErrorText("");
          } else if (data.etrNumber) {
            setDisableUpdateButton(true);
            setErrorText(`Mapping for PA Number '${modalPaNumber}' already exists
            for ETR Record: ${data.etrNumber}.`);
          }
        } else {
          setDisableUpdateButton(true);
          setErrorText("All fields must be filled out.");
        }
      });
      API.getIfProgramInTiering(modalPaNumber).then(data => {
        setModalProgramInTiering(data.programInTiering);
      });
    } else {
      setDisableUpdateButton(true);
      setErrorText("No changes made to mapping.");
    }
  }, [modalPaNumber]);

  return (
    <>
      <div className={`modal ${visible ? "is-active" : ""}`}>
        <div className="modal-background" />
        <Modal className="modal-card">
          <ModalHeader className="modal-card-head">
            <p className="modal-card-title">
              <FontAwesomeIcon className={`has-text-${bulmaColor}`} icon={faEdit} />
              <label>Update ETR PA Mapping</label>
            </p>

            <button
              type="button"
              className="delete"
              aria-label="close"
              onClick={buttonCancelAction}
            />
          </ModalHeader>
          <section className="modal-card-body has-text-centered">
            <b>
              <TextEmphasis>Warning</TextEmphasis>
            </b>
            <br />
            <b style={{ fontSize: "16px" }}>
              {`Updating this mapping will update the Tier of the program associated
              with the respective PA Number.
              `}
            </b>
            {errorText ? (
              <div className="is-fullwidth has-text-centered">
                <TextEmphasis>{errorText}</TextEmphasis>
              </div>
            ) : null}
            <EqualColumns>
              <InputField
                title="PA Number"
                value={modalPaNumber}
                onChange={e => {
                  setModalPaNumber(e.target.value.toUpperCase());
                }}
                placeholder="Enter PA Number"
                style={{ textTransform: "uppercase" }}
                // debounceTimeout={200}
                // debounce
                // haverstable={0}
              />
              <InputField
                title="Program Name"
                value={modalProgramName ?? modalPmeoData?.project_name}
                placeholder="Generated from PA Number"
                disabled
              />
              <InputField
                title="Program in Tiering"
                value={modalProgramInTiering ? "Yes" : "No"}
                placeholder="Generated from PA Number"
                disabled
              />
            </EqualColumns>
          </section>
          <footer className="modal-card-foot">
            <EqualColumns style={{ width: "100%" }}>
              <button
                className={`button is-fullwidth is-${bulmaColor}`}
                onClick={() => {
                  updateAction(
                    mappingId,
                    etrNumber,
                    modalPaNumber,
                    modalProgramName,
                    modalProgramInTiering,
                    paNumber
                  );
                  setModalProgramName(modalProgramName);
                  setModalProgramInTiering(modalProgramInTiering);
                }}
                disabled={disableUpdateButton || !modalProgramName}
              >
                Confirm Update
              </button>
              <button className="button is-fullwidth" onClick={buttonCancelAction}>
                Cancel
              </button>
            </EqualColumns>
          </footer>
        </Modal>
      </div>
    </>
  );
}
