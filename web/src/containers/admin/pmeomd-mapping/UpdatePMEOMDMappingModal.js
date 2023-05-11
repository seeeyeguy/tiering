import React from "react";
import styled from "styled-components";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit } from "@fortawesome/free-solid-svg-icons";
import { Select, InputField } from "components/StyledComponents";
import { EqualColumns } from "@pmo-common/react-components";

import * as API from "containers/admin/utils/api";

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

export function UpdatePMEOMDMappingModal({
  mappingId,
  pmeoField,
  pmeoValue,
  tieringUiValue,
  options,
  visible,
  updateAction,
  buttonCancelAction,
}) {
  const [modalPmeoField, setModalPmeoField] = React.useState(pmeoField);
  const [modalPmeoValue, setModalPmeoValue] = React.useState(pmeoValue);
  const [modalTieringUiValue, setModalTieringUiValue] = React.useState(tieringUiValue);
  const [errorText, setErrorText] = React.useState("");
  const [disableUpdateButton, setDisableUpdateButton] = React.useState(false);

  React.useEffect(() => {
    if (
      pmeoField !== modalPmeoField ||
      pmeoValue !== modalPmeoValue ||
      tieringUiValue !== modalTieringUiValue
    ) {
      API.validateDuplicatePMEOMapping(mappingId, modalPmeoValue).then(data => {
        if (modalPmeoField && modalPmeoValue && modalTieringUiValue) {
          if (data === 200) {
            setDisableUpdateButton(false);
            setErrorText("");
          } else if (data === 400) {
            setDisableUpdateButton(true);
            setErrorText(`Mapping for PMEO Value '${modalPmeoValue}' already exists.`);
          }
        } else {
          setDisableUpdateButton(true);
          setErrorText("All fields must be filled out.");
        }
      });
    } else {
      setDisableUpdateButton(true);
      setErrorText("No changes made to PMEO mapping.");
    }
  }, [modalPmeoField, modalPmeoValue, modalTieringUiValue]);

  return (
    <>
      <div className={`modal ${visible ? "is-active" : ""}`}>
        <div className="modal-background" />
        <Modal className="modal-card">
          <ModalHeader className="modal-card-head">
            <p className="modal-card-title">
              <FontAwesomeIcon className={`has-text-${bulmaColor}`} icon={faEdit} />
              <label>Update PMEO Mapping</label>
            </p>

            <button
              type="button"
              className="delete"
              aria-label="close"
              onClick={buttonCancelAction}
            />
          </ModalHeader>
          <section
            className="modal-card-body has-text-centered"
            style={{ height: "17.5rem" }}
          >
            <b>
              <TextEmphasis>Warning</TextEmphasis>
            </b>
            <br />
            {`Updating this mapping can change the fields that PMEO affects
            in existing Programs.
            `}
            {errorText ? (
              <div className="is-fullwidth has-text-centered">
                <TextEmphasis>{errorText}</TextEmphasis>
              </div>
            ) : null}
            <EqualColumns>
              <Select
                title={"PMEO Field"}
                value={{
                  value: modalPmeoField || pmeoField,
                  label: modalPmeoField || pmeoField,
                }}
                onChange={opt => {
                  setModalPmeoField(opt.value);
                }}
                options={options}
                isClearable={false}
              />
              <InputField
                title="PMEO Value"
                value={pmeoValue || modalPmeoValue}
                onChange={e => {
                  setModalPmeoValue(e.target.value);
                }}
                placeholder="Enter PMEO value"
                debounceTimeout={200}
                debounce
                haverstable={0}
              />
              <InputField
                title="Tiering UI Value"
                value={tieringUiValue || modalTieringUiValue}
                onChange={e => {
                  setModalTieringUiValue(e.target.value);
                }}
                placeholder="Enter Tiering UI Value"
                debounceTimeout={200}
                debounce
                haverstable={0}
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
                    modalPmeoField,
                    modalPmeoValue,
                    modalTieringUiValue
                  );
                  setModalPmeoValue(modalPmeoValue);
                  setModalTieringUiValue(modalTieringUiValue);
                }}
                disabled={disableUpdateButton}
              >
                Confirm Update
              </button>
              <button
                className="button is-fullwidth"
                onClick={() => {
                  buttonCancelAction();
                  setModalPmeoValue("");
                  setModalTieringUiValue("");
                }}
              >
                Cancel
              </button>
            </EqualColumns>
          </footer>
        </Modal>
      </div>
    </>
  );
}
