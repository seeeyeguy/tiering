import React from "react";
import { TitledBox, EqualColumns, Column } from "@pmo-common/react-components";
import axios from "axios";

import { useGetPMEODataQuery } from "services/api";
import UtilsAPI from "utils/api";

import { GetIsAdmin } from "containers/api";
import DownloadButton from "containers/admin/utils/components/DownloadButton";
import * as API from "containers/enterprise-record/enterprise/api.js";
import { sleep } from "containers/admin/utils/utils";
import { UpdateEtrPaMappingModal } from "containers/enterprise-record/enterprise/UpdateEtrPaMappingModal";

import styled from "styled-components";
import { InputField } from "components/StyledComponents";
import WarningModal from "components/WarningModal.js";
import { BUTTON_STATE } from "components/Button";
import { SelectTable } from "components/StyledComponents";

const NoMappingsFound = () => (
  <tr>
    <td colSpan={3}>
      <em>No mappings found in the database.</em>
    </td>
  </tr>
);

const StyledButton = styled.button`
  margin: 0.25rem auto;
`;

const EnterprisePaMapping = ({ etrNumber }) => {
  const [buttonAddEtrPaMapping, setButtonAddEtrPaMapping] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [paNumber, setPaNumber] = React.useState("");
  const [programName, setProgramName] = React.useState("");
  const [programInTiering, setProgramInTiering] = React.useState(false);
  const [disableCreateButton, setDisableCreateButton] = React.useState(false);
  const [etrPaMappings, setEtrPaMappings] = React.useState([]);
  const [updateIndex, setUpdateIndex] = React.useState(null);
  const [deleteIndex, setDeleteIndex] = React.useState(null);
  const [renderUpdateModal, setRenderUpdateModal] = React.useState(false);
  const [renderDeleteModal, setRenderDeleteModal] = React.useState(false);
  const [errorText, setErrorText] = React.useState("");
  const { data: pmeoData } = useGetPMEODataQuery({ pa_number: paNumber });
  const [payloadProgramName, setPayloadProgramName] = React.useState("");
  const [userIsAdmin, setUserIsAdmin] = React.useState(false);
  const [_mode, setMode] = React.useState(null);

  React.useEffect(() => {
    axios.get(UtilsAPI.TIERING.v1.GET_MODE).then(resp => {
      setMode(resp.data.mode);
    });
    GetIsAdmin().then(resp => {
      setUserIsAdmin(resp.is_admin);
    });
  }, []);

  React.useEffect(() => {
    API.getEtrPaMappings().then(data => {
      if (data) {
        const etrPaMappings = data.map(m => ({
          id: m.id,
          etrNumber: m.etr_number,
          paNumber: m.pa_number,
          programName: m.program_name,
          programInTiering: m.program_in_tiering,
        }));

        setEtrPaMappings(m => [...m, ...etrPaMappings]);
      }
    });
  }, []);

  React.useEffect(() => {
    setPayloadProgramName("");
    if (paNumber) {
      setPayloadProgramName(pmeoData?.project_name);
    }
  }, [pmeoData]);

  React.useEffect(() => {
    setProgramName(payloadProgramName || "");
    console.log(`payload program name: ${payloadProgramName}`);
  }, [payloadProgramName]);

  React.useEffect(() => {
    if (paNumber) {
      console.log(`program name: ${programName}`);
      API.validateDuplicateEtrPaMapping(paNumber).then(data => {
        if (!data.etrNumber) {
          setDisableCreateButton(false);
          setErrorText("");
        } else if (data.etrNumber) {
          setDisableCreateButton(true);
          setErrorText(`ETR Mapping for PA Number '${paNumber}' already exists
          for ETR Record: ${data.etrNumber}.`);
        }
      });
      API.getIfProgramInTiering(paNumber).then(data => {
        setProgramInTiering(data.programInTiering);
      });
    } else {
      setProgramInTiering(false);
      setProgramName("");
    }
  }, [paNumber]);

  const updatedEtrPaMappings = (
    action,
    currentEtrPaMappings,
    mappingId,
    etrNumber,
    paNumber,
    programName,
    programInTiering
  ) => {
    if (action === "ADD") {
      return [
        {
          id: mappingId,
          etrNumber: etrNumber,
          paNumber: paNumber,
          programName: programName,
          programInTiering: programInTiering,
        },
        ...currentEtrPaMappings,
      ];
    }
    if (action === "UPDATE") {
      return currentEtrPaMappings.map(mapping => {
        if (mapping.id === mappingId) {
          return {
            id: mappingId,
            etrNumber: etrNumber,
            paNumber: paNumber,
            programName: programName,
            programInTiering: programInTiering,
          };
        }
        return mapping;
      });
    }
    if (action === "DELETE") {
      return currentEtrPaMappings.filter(mapping => mapping.id !== mappingId);
    }
  };

  const upsertEtrPaMapping = (
    id,
    etrNumber,
    paNumber,
    programName,
    programInTiering,
    deleteMapping,
    oldPaNumber,
    action
  ) => {
    API.upsertEtrPaMapping(
      id,
      etrNumber,
      paNumber,
      programName,
      programInTiering,
      oldPaNumber,
      deleteMapping
    )
      .then(async data => {
        if (data.id) {
          const currentEtrPaMappings = [...etrPaMappings];
          const newEtrPAMappings = updatedEtrPaMappings(
            action,
            currentEtrPaMappings,
            data.id,
            data.etrNumber,
            data.paNumber,
            data.programName,
            data.programInTiering
          );
          setEtrPaMappings(newEtrPAMappings);
        }
        if (action === "ADD") {
          setButtonAddEtrPaMapping(BUTTON_STATE.PROCESS_SUCCESS);
          await sleep(2000);
          setButtonAddEtrPaMapping(BUTTON_STATE.STANDBY);
        }
      })
      .catch(async () => {
        if (action === "ADD") {
          setButtonAddEtrPaMapping(BUTTON_STATE.PROCESS_FAILED);
          await sleep(2000);
          setButtonAddEtrPaMapping(BUTTON_STATE.STANDBY);
        }
      });
  };

  const addEtrPaMapping = () => {
    if (etrNumber && paNumber && programName) {
      upsertEtrPaMapping(
        null,
        etrNumber,
        paNumber,
        programName,
        programInTiering,
        false,
        null,
        "ADD"
      );
    }
  };

  const updateEtrPaMapping = (
    mappingId,
    etrNumber,
    paNumber,
    programName,
    programInTiering,
    oldPaNumber
  ) => {
    console.log(`mappingID: ${mappingId}`);
    console.log(`etrNumber: ${etrNumber}`);
    console.log(`paNumber: ${paNumber}`);
    console.log(`programName: ${programName}`);
    console.log(`programInTiering: ${programInTiering}`);
    if (mappingId && etrNumber && paNumber && programName && oldPaNumber) {
      upsertEtrPaMapping(
        mappingId,
        etrNumber,
        paNumber,
        programName,
        programInTiering,
        false,
        oldPaNumber,
        "UPDATE"
      );
    }
  };

  const deleteEtrPaMapping = (
    mappingId,
    etrNumber,
    paNumber,
    programName,
    programInTiering
  ) => {
    if (mappingId) {
      upsertEtrPaMapping(
        mappingId,
        etrNumber,
        paNumber,
        programName,
        programInTiering,
        true,
        null,
        "DELETE"
      );
    }
  };

  const renderRows = mappings => {
    if (mappings?.length === 0) {
      return <NoMappingsFound />;
    }
    return mappings.map((mapping, i) => {
      return (
        <tr key={i}>
          <td>{mapping.paNumber}</td>
          <td>{mapping.programName}</td>
          <td>{mapping.programInTiering ? "Yes" : "No"}</td>
          <td>
            <StyledButton
              className="button is-small"
              onClick={() => {
                setRenderUpdateModal(true);
                setUpdateIndex(i);
              }}
              disabled={!userIsAdmin}
            >
              Update
            </StyledButton>
            <span> </span>
            <StyledButton
              className="button is-small is-danger"
              onClick={() => {
                setRenderDeleteModal(true);
                setDeleteIndex(i);
              }}
              disabled={!userIsAdmin}
            >
              Delete
            </StyledButton>
            {renderUpdateModal && (
              <UpdateEtrPaMappingModal
                mappingId={mapping.id}
                etrNumber={mapping.etrNumber}
                paNumber={mapping.paNumber}
                programName={mapping.programName}
                programInTiering={mapping.programInTiering}
                visible={updateIndex === i}
                // updateAction={() => {
                //   updateEtrPaMapping(
                //     mapping.id,
                //     mapping.etrNumber,
                //     mapping.paNumber,
                //     mapping.programName,
                //     mapping.programInTiering
                //   );
                updateAction={(
                  mappingId,
                  etrNumber,
                  paNumber,
                  programName,
                  programInTiering,
                  oldPaNumber
                ) => {
                  updateEtrPaMapping(
                    mappingId,
                    etrNumber,
                    paNumber,
                    programName,
                    programInTiering,
                    oldPaNumber
                  );
                  setUpdateIndex(null);
                }}
                buttonCancelAction={() => {
                  setRenderUpdateModal(false);
                  setUpdateIndex(null);
                }}
              />
            )}
            {renderDeleteModal && (
              <WarningModal
                toDelete={mapping.programName || ""}
                warningText="Confirm ETR PA Mapping Deletion"
                visible={deleteIndex == i}
                deleteAction={() => {
                  deleteEtrPaMapping(
                    mapping.id,
                    mapping.etrNumber,
                    mapping.paNumber,
                    mapping.programName,
                    mapping.programInTiering
                  );
                  setDeleteIndex(null);
                }}
                buttonCancelAction={() => {
                  setRenderDeleteModal(false);
                  setDeleteIndex(null);
                }}
              />
            )}
          </td>
        </tr>
      );
    });
  };

  const renderTable = etrNumber => {
    return (
      <SelectTable>
        <thead>
          <tr>
            <th>PA Number</th>
            <th>Program Name</th>
            <th>Program in Tiering</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody style={{ maxHeight: "800px" }}>
          {renderRows(etrPaMappings.filter(mapping => mapping.etrNumber === etrNumber))}
        </tbody>
      </SelectTable>
    );
  };

  return (
    <>
      <TitledBox title="ETR PA Mapping Table">
        <Column>
          <span>
            <b>ETR PA Mappings: </b>
            <li>Need an Enterprise ID before being able to add ETR PA Mappings.</li>
            <li>Only one mapping per PA Number is allowed.</li>
            <li>
              To add a new ETR PA Mapping, fill out the PA Number field. Then press the
              "Add ETR PA Mapping" button.
            </li>
            <li>
              To edit an ETR PA Mapping, press the "Update" button next to the mapping,
              fill out all fields and confirm changes.
            </li>
            <li>
              To delete a ETR PA Mapping, press the "Delete" button next to the mapping
              and confirm deletion.
            </li>
          </span>
        </Column>
        <EqualColumns>
          <InputField
            title={"PA Number"}
            value={paNumber}
            onChange={e => {
              setPaNumber(e.target.value.toUpperCase());
            }}
            style={{ textTransform: "uppercase" }}
            placeholder={etrNumber ? "" : "Need Enterprise ID"}
            disabled={!userIsAdmin || !etrNumber}
          />
          <InputField
            title="Program Name"
            value={programName ?? pmeoData?.project_name}
            placeholder={
              paNumber
                ? programName
                  ? programName
                  : "No program name found"
                : "Generated from PA Number"
            }
            disabled
          />
          <InputField
            title="Program in Tiering"
            // value={paNumber ? programInTiering : false}
            value={programInTiering ? "Yes" : "No"}
            placeholder={"Generated from PA Number"}
            disabled
          />
        </EqualColumns>
        {errorText ? <b>{errorText}</b> : null}
        <DownloadButton
          title="Add ETR PA Mapping"
          onClick={() => {
            addEtrPaMapping();
            setPaNumber("");
            setProgramName("");
            setProgramInTiering("");
          }}
          disabled={!paNumber || !programName || !userIsAdmin || disableCreateButton}
          status={buttonAddEtrPaMapping}
        />
        {renderTable(etrNumber)}
      </TitledBox>
    </>
  );
};

export default EnterprisePaMapping;
