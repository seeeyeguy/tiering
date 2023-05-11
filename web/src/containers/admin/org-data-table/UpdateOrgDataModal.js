import React from "react";
import styled from "styled-components";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit } from "@fortawesome/free-solid-svg-icons";
import { InputField } from "components/StyledComponents";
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

export function UpdateOrgDataModal({
  orgDataId,
  sector,
  division,
  visible,
  updateAction,
  buttonCancelAction,
}) {
  const [modalSector, setModalSector] = React.useState(sector);
  const [modalDivision, setModalDivision] = React.useState(division);
  const [errorText, setErrorText] = React.useState("");
  const [disableUpdateButton, setDisableUpdateButton] = React.useState(false);

  React.useEffect(() => {
    if (sector !== modalSector || division !== modalDivision) {
      API.validateDuplicateOrgData(orgDataId, modalSector, modalDivision).then(data => {
        if (modalSector && modalDivision) {
          if (data === 200) {
            setDisableUpdateButton(false);
            setErrorText("");
          } else if (data === 400) {
            setDisableUpdateButton(true);
            setErrorText(`Org Data for Sector: '${modalSector}' and Division: '${modalDivision}'
          already exists.`);
          }
        } else {
          setDisableUpdateButton(true);
          setErrorText("All fields must be filled out.");
        }
      });
    } else {
      setDisableUpdateButton(true);
      setErrorText("No changes made to Org Data.");
    }
  }, [modalSector, modalDivision]);

  return (
    <>
      <div className={`modal ${visible ? "is-active" : ""}`}>
        <div className="modal-background" />
        <Modal className="modal-card">
          <ModalHeader className="modal-card-head">
            <p className="modal-card-title">
              <FontAwesomeIcon className={`has-text-${bulmaColor}`} icon={faEdit} />
              <label>Update Org Data</label>
            </p>

            <button
              type="button"
              className="delete"
              aria-label="close"
              onClick={() => {
                buttonCancelAction();
                setModalSector("");
                setModalDivision("");
              }}
            />
          </ModalHeader>
          <section className="modal-card-body has-text-centered">
            <b>
              <TextEmphasis>Warning</TextEmphasis>
            </b>
            <br />
            {`Updating this Org Data will change the dropdown options for Sector
            and Division.
            `}
            {errorText ? (
              <div className="is-fullwidth has-text-centered">
                <TextEmphasis>{errorText}</TextEmphasis>
              </div>
            ) : null}
            <EqualColumns>
              <InputField
                title="Sector"
                value={sector || modalSector}
                onChange={e => {
                  setModalSector(e.target.value);
                }}
                placeholder="Enter Sector"
                debounceTimeout={200}
                debounce
                haverstable={0}
              />
              <InputField
                title="Division"
                value={division || modalDivision}
                onChange={e => {
                  setModalDivision(e.target.value);
                }}
                placeholder="Enter Division"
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
                  updateAction(orgDataId, modalSector, modalDivision);
                  setModalSector(modalSector);
                  setModalDivision(modalDivision);
                }}
                disabled={disableUpdateButton}
              >
                Confirm Update
              </button>
              <button
                className="button is-fullwidth"
                onClick={() => {
                  buttonCancelAction();
                  setModalSector("");
                  setModalDivision("");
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
