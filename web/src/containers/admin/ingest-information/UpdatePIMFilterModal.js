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

export function UpdatePIMFilterModal({
  filterId,
  pimFilter,
  pimFilterValue,
  visible,
  updateAction,
  buttonCancelAction,
}) {
  const [modalFilterValue, setModalFilterValue] = React.useState(pimFilterValue);
  const [errorText, setErrorText] = React.useState("");
  const [disableUpdateButton, setDisableUpdateButton] = React.useState(false);

  React.useEffect(() => {
    if (pimFilterValue !== modalFilterValue) {
      API.validateDuplicatePIMFilter(filterId, pimFilter, modalFilterValue).then(
        data => {
          if (modalFilterValue) {
            if (data === 200) {
              setDisableUpdateButton(false);
              setErrorText("");
            } else if (data === 400) {
              setDisableUpdateButton(true);
              setErrorText(`Filter value for '${modalFilterValue}' already exists.`);
            }
          } else {
            setDisableUpdateButton(true);
            setErrorText("All fields must be filled out.");
          }
        }
      );
    } else {
      setDisableUpdateButton(true);
      setErrorText("No changes made to filter.");
    }
  }, [modalFilterValue]);

  return (
    <>
      <div className={`modal ${visible ? "is-active" : ""}`}>
        <div className="modal-background" />
        <Modal className="modal-card">
          <ModalHeader className="modal-card-head">
            <p className="modal-card-title">
              <FontAwesomeIcon className={`has-text-${bulmaColor}`} icon={faEdit} />
              <label>Update PIM Filter</label>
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
            {`Updating this filter will change the values that the PIM Ingest script
            accepts.
            `}
            {errorText ? (
              <div className="is-fullwidth has-text-centered">
                <TextEmphasis>{errorText}</TextEmphasis>
              </div>
            ) : null}
            <InputField
              title="Filter Value"
              value={pimFilterValue || modalFilterValue}
              onChange={e => {
                setModalFilterValue(e.target.value);
              }}
              placeholder="Enter Filter value"
              debounceTimeout={200}
              debounce
              haverstable={0}
            />
          </section>
          <footer className="modal-card-foot">
            <EqualColumns style={{ width: "100%" }}>
              <button
                className={`button is-fullwidth is-${bulmaColor}`}
                onClick={() => {
                  updateAction(filterId, pimFilter, modalFilterValue);
                  setModalFilterValue(modalFilterValue);
                }}
                disabled={disableUpdateButton}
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
