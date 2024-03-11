import React from "react";
import { TitledBox, EqualColumns, Column } from "@pmo-common/react-components";
import axios from "axios";
import { toast } from "react-toastify";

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
import { useEnterpriseSlice } from "./hooks/useEnterprise";
import { updateEtrFields } from "containers/enterprise-record/enterprise/enterpriseSlice";
import { useAppDispatch } from "appStore";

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

const EnterprisePaMapping = ({
  etrNumber,
  etrIsActive,
  contractValueSaveReminder,
  contractValueSaveReminderCbFunction,
  disableContractValueCbFunction,
}) => {
  const [buttonAddEtrPaMapping, setButtonAddEtrPaMapping] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [paNumber, setPaNumber] = React.useState("");
  const [programName, setProgramName] = React.useState("");
  const [programInTiering, setProgramInTiering] = React.useState(false);
  const [programNameFromTiering, setProgramNameFromTiering] = React.useState("");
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

  const { state } = useEnterpriseSlice();
  const dispatch = useAppDispatch();

  /**
   * Updates the value of the Contract Value field
   * from the computed value for the associated Programs
   * PMEO contract value data.
   */
  const updateContractValueFromPMEO = React.useCallback(async () => {
    if (state?.etr_id) {
      try {
        const contractValue = await API.getETRContractValueFromPMEO(state?.etr_id);
        if (contractValue !== null) {
          // Update etr_total_contract_value in enterprise state with
          // value fetched from PMEO.
          dispatch(
            updateEtrFields({ ...state, etr_total_contract_value: contractValue })
          );
          // Call callback function to disable the Contract Value field.
          disableContractValueCbFunction(true);
          console.log(contractValueSaveReminder);
          // Send toast notification to prompt user to save ETR if the
          // contractValueSaveReminder is true.
          if (contractValueSaveReminder) {
            toast.info("Contract Value fetched from PMEO for ETR, please save.", {
              position: "top-center",
              autoClose: 10000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
              theme: "dark",
            });
          }
        } else {
          // If no value was calculated from PMEO
          // then call callback function to make sure
          // the Contract Value field is enabled.
          disableContractValueCbFunction(false);
        }
      } catch (error) {
        console.error(error.message);
        toast.error(error?.message, {
          position: "top-center",
          autoClose: 10000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "dark",
        });
      }
    }
  }, [state, dispatch, updateEtrFields, contractValueSaveReminder]);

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
      setPayloadProgramName(pmeoData?.proj_description);
    }
  }, [pmeoData]);

  React.useEffect(() => {
    setProgramName(payloadProgramName || programNameFromTiering || "");
  }, [payloadProgramName, programNameFromTiering]);

  React.useEffect(() => {
    if (paNumber) {
      API.validateDuplicateEtrPaMapping(null, paNumber).then(data => {
        if (!data.etrNumber) {
          setDisableCreateButton(false);
          setErrorText("");
        } else if (data.etrNumber) {
          setDisableCreateButton(true);
          setErrorText(`ETR Mapping for PA Number '${paNumber}' already exists
          for ETR Record: ${data.etrNumber}.`);
        }
      });
      API.checkIfProgramInTiering(paNumber).then(data => {
        setProgramInTiering(data.programInTiering);
        if (data.programInTiering) {
          setProgramNameFromTiering(data.programNameFromTiering);
        } else {
          setProgramNameFromTiering("");
        }
      });
    } else {
      setProgramInTiering(false);
      setProgramNameFromTiering("");
      setProgramName("");
    }
  }, [paNumber]);

  /**
   *  This useEffect call the updateContractValueFromPMEO
   *  funcition everytime the etrPaMappings local state variable
   *  or the state.etr_id value changes.
   */
  React.useEffect(() => {
    updateContractValueFromPMEO();
  }, [etrPaMappings, state?.etr_id]);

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
          contractValueSaveReminderCbFunction(true);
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
    if (etrNumber && paNumber) {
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
    if (mappingId && etrNumber && paNumber && oldPaNumber) {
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
        <tr id={`etrpamapping_table_row_${i}`} key={i}>
          <td>{mapping.paNumber}</td>
          <td>{mapping.programName}</td>
          <td>{mapping.programInTiering ? "Yes" : "No"}</td>
          <td>
            <StyledButton
              id={`etrpamapping_table_row_${i}_update_button`}
              className="button is-small"
              onClick={() => {
                setRenderUpdateModal(true);
                setUpdateIndex(i);
              }}
              disabled={!userIsAdmin || !etrIsActive}
            >
              Update
            </StyledButton>
            <span> </span>
            <StyledButton
              id={`etrpamapping_table_row_${i}_delete_button`}
              className="button is-small is-danger"
              onClick={() => {
                setRenderDeleteModal(true);
                setDeleteIndex(i);
              }}
              disabled={!userIsAdmin || !etrIsActive}
            >
              Delete
            </StyledButton>
            {renderUpdateModal && (
              <UpdateEtrPaMappingModal
                id={`etrpamapping_table_row_${i}_update_modal`}
                mappingId={mapping.id}
                etrNumber={mapping.etrNumber}
                paNumber={mapping.paNumber}
                programName={mapping.programName}
                programInTiering={mapping.programInTiering}
                visible={updateIndex === i}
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
                id={`etrpamapping_table_row_${i}_delete_modal`}
                toDelete={mapping.programName || ""}
                warningText="Confirm ETR PA Mapping Deletion"
                visible={deleteIndex === i}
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
      <SelectTable id="etrpamapping_table">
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
            <li>
              You must Save the Enterprise record upon creation before being able to add
              ETR PA Mappings.
            </li>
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
            id="etrpamapping_pa_number"
            title="PA Number"
            value={paNumber}
            onChange={e => {
              setPaNumber(e.target.value.toUpperCase());
            }}
            style={{ textTransform: "uppercase" }}
            placeholder={etrNumber ? "" : "Need Enterprise ID"}
            disabled={!userIsAdmin || !etrNumber || !etrIsActive}
          />
          <InputField
            id="etrpamapping_program_name"
            title="Program Name"
            value={programName || pmeoData?.proj_description || ""}
            onChange={e => {
              setProgramName(e.target.value);
            }}
            placeholder={
              paNumber
                ? programName
                  ? programName
                  : "No Program Name Found"
                : "Generated from PA Number"
            }
            disabled={
              !userIsAdmin ||
              !etrNumber ||
              !etrIsActive ||
              pmeoData?.proj_description ||
              programNameFromTiering
            }
          />
          <InputField
            id="etrpamapping_program_in_tiering"
            title="Program in Tiering"
            value={programInTiering ? "Yes" : "No"}
            placeholder="Generated from PA Number"
            disabled
          />
        </EqualColumns>
        {errorText ? <b>{errorText}</b> : null}
        <DownloadButton
          id="etrpamapping_add_etr_pa_mapping_button"
          title="Add ETR PA Mapping"
          onClick={() => {
            addEtrPaMapping();
            setPaNumber("");
            setProgramName("");
            setProgramInTiering("");
          }}
          disabled={!paNumber || !userIsAdmin || disableCreateButton}
          status={buttonAddEtrPaMapping}
        />
        {renderTable(etrNumber)}
      </TitledBox>
    </>
  );
};

export default EnterprisePaMapping;
