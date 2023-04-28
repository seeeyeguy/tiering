import React from "react";
import { TitledBox, EqualColumns, Column } from "@pmo-common/react-components";

import { BUTTON_STATE } from "components/Button";

import DownloadButton from "containers/admin/utils/components/DownloadButton";
import * as API from "containers/admin/utils/api";
import { sleep } from "containers/admin/utils/utils";
import styled from "styled-components";
import { Accordion, Icon } from "semantic-ui-react";
import { Select, InputField } from "components/StyledComponents";
import { UpdatePMEOMDMappingModal } from "containers/admin/pmeomd-mapping/UpdatePMEOMDMappingModal";
import WarningModal from "components/WarningModal.js";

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

const TextEmphasis = styled.label`
  text-decoration: underline;
  text-decoration-color: var(--color-vibrant-red);
  font-weight: bold;
  font-size: 2em;
`;

const options = [
  { value: "Contract Type", label: "Contract Type" },
  { value: "Division", label: "Division" },
  { value: "Sector", label: "Sector" },
  { value: "Segment", label: "Segment" },
];

const PMEOMDMapping = () => {
  const [buttonAddPmeoMapping, setButtonAddPmeoMapping] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [pmeoField, setPmeoField] = React.useState("Contract Type");
  const [pmeoValue, setPmeoValue] = React.useState("");
  const [tieringUiValue, setTieringUiValue] = React.useState("");
  const [pmeoMappings, setPmeoMappings] = React.useState([]);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [updateIndex, setUpdateIndex] = React.useState(null);
  const [deleteIndex, setDeleteIndex] = React.useState(null);
  const [renderUpdateModal, setRenderUpdateModal] = React.useState(false);
  const [renderDeleteModal, setRenderDeleteModal] = React.useState(false);
  const [errorText, setErrorText] = React.useState("");
  const [disableAddPmeoMappingButton, setDisableAddPmeoMappingButton] = React.useState(
    false
  );

  React.useEffect(() => {
    API.getPMEOMappings().then(data => {
      if (data) {
        const pmeoMappings = data.map(m => ({
          id: m.id,
          pmeoField: m.pmeo_field,
          pmeoValue: m.pmeo_value,
          tieringUiValue: m.tiering_ui_value,
        }));

        setPmeoMappings(m => [...m, ...pmeoMappings]);
      }
    });
  }, []);

  React.useEffect(() => {
    if (pmeoValue) {
      API.validateDuplicatePMEOMapping(null, pmeoValue).then(data => {
        if (data === 200) {
          setDisableAddPmeoMappingButton(false);
          setErrorText("");
        } else if (data === 400) {
          setDisableAddPmeoMappingButton(true);
          setErrorText(`Mapping for PMEO Value '${pmeoValue}' already exists.`);
        }
      });
    }
  }, [pmeoValue]);

  const setActiveTab = (_, titleProps) => {
    const { index } = titleProps;
    setActiveIndex(ai => (ai === index ? -1 : index));
  };

  const updatedPmeoMappings = (
    action,
    currentMappings,
    mappingId,
    pmeoField,
    pmeoValue,
    tieringUiValue
  ) => {
    if (action === "ADD") {
      return [
        {
          id: mappingId,
          pmeoField: pmeoField,
          pmeoValue: pmeoValue,
          tieringUiValue: tieringUiValue,
        },
        ...currentMappings,
      ];
    }
    if (action === "UPDATE") {
      return currentMappings.map(mapping => {
        if (mapping.id === mappingId) {
          return {
            id: mappingId,
            pmeoField: pmeoField,
            pmeoValue: pmeoValue,
            tieringUiValue: tieringUiValue,
          };
        }
        return mapping;
      });
    }
    if (action === "DELETE") {
      return currentMappings.filter(mapping => mapping.id !== mappingId);
    }
  };

  const upsertPmeoMapping = (
    id,
    pmeoField,
    pmeoValue,
    tieringUiValue,
    deleteMapping,
    action
  ) => {
    API.upsertPMEOMapping(id, pmeoField, pmeoValue, tieringUiValue, deleteMapping)
      .then(async data => {
        if (data.id) {
          const currentMappings = [...pmeoMappings];
          const newPmeoMappings = updatedPmeoMappings(
            action,
            currentMappings,
            data.id,
            data.pmeoField,
            data.pmeoValue,
            data.tieringUiValue
          );
          setPmeoMappings(newPmeoMappings);
        }
        if (action === "ADD") {
          setButtonAddPmeoMapping(BUTTON_STATE.PROCESS_SUCCESS);
          await sleep(2000);
          setButtonAddPmeoMapping(BUTTON_STATE.STANDBY);
        }
      })
      .catch(async () => {
        if (action === "ADD") {
          setButtonAddPmeoMapping(BUTTON_STATE.PROCESS_FAILED);
          await sleep(2000);
          setButtonAddPmeoMapping(BUTTON_STATE.STANDBY);
        }
      });
  };

  const addPmeoMapping = () => {
    if (pmeoField && pmeoValue && tieringUiValue) {
      upsertPmeoMapping(null, pmeoField, pmeoValue, tieringUiValue, false, "ADD");
    }
  };

  const updatePmeoMapping = (mappingId, pmeoField, pmeoValue, tieringUiValue) => {
    if (mappingId && pmeoField && pmeoValue && tieringUiValue) {
      upsertPmeoMapping(
        mappingId,
        pmeoField,
        pmeoValue,
        tieringUiValue,
        false,
        "UPDATE"
      );
    }
  };

  const deletePmeoMapping = mappingId => {
    if (mappingId) {
      upsertPmeoMapping(
        mappingId,
        pmeoField,
        pmeoValue,
        tieringUiValue,
        true,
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
          <td>{mapping.pmeoValue}</td>
          <td>{mapping.tieringUiValue}</td>
          <td>
            <StyledButton
              className="button is-small"
              onClick={() => {
                setRenderUpdateModal(true);
                setUpdateIndex(i);
              }}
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
            >
              Delete
            </StyledButton>
            {renderUpdateModal && (
              <UpdatePMEOMDMappingModal
                mappingId={mapping.id}
                pmeoField={mapping.pmeoField}
                pmeoValue={mapping.pmeoValue}
                tieringUiValue={mapping.tieringUiValue}
                options={options}
                visible={updateIndex === i}
                updateAction={(mappingId, pmeoField, pmeoValue, tieringUiValue) => {
                  updatePmeoMapping(mappingId, pmeoField, pmeoValue, tieringUiValue);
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
                toDelete={mapping.pmeoValue || ""}
                warningText="Confirm Mapping Deletion"
                visible={deleteIndex == i}
                deleteAction={() => {
                  deletePmeoMapping(mapping.id);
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

  const renderTable = pmeoField => {
    return (
      <SelectTable>
        <thead>
          <tr>
            <th>PMEO Value</th>
            <th>Tiering UI Value</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody style={{ maxHeight: "800px" }}>
          {renderRows(pmeoMappings.filter(mapping => mapping.pmeoField === pmeoField))}
        </tbody>
      </SelectTable>
    );
  };

  return (
    <>
      <TitledBox title="PMEO Mapping Table">
        <Column>
          <span>
            <b>PMEO Mappings: </b>
            <ul>
              <li>
                To add a new PMEO Mapping, fill out the PMEO Field, PMEO Value, and
                Tiering UI Value fields. Then press the "Add PMEO Mapping" button.
              </li>
              <li>
                To edit a PMEO Mapping, press the "Update" button next to the mapping,
                fill out all fields and confirm changes.
              </li>
              <li>
                To delete a PMEO Mapping, press the "Delete" button next to the mapping
                and confirm deletion.
              </li>
              <li>Note: Only one mapping per PMEO Value is allowed.</li>
            </ul>
          </span>
          <br />
        </Column>
      </TitledBox>
      <TitledBox title="PMEO Mappings Table">
        <EqualColumns>
          <Select
            title={"PMEO Field"}
            value={{ value: pmeoField, label: pmeoField }}
            onChange={opt => {
              setPmeoField(opt.value);
            }}
            options={options}
            isClearable={false}
          />
          <InputField
            title="PMEO Value"
            value={pmeoValue}
            onChange={e => {
              setPmeoValue(e.target.value);
            }}
            placeholder="Enter PMEO value"
            debounceTimeout={100}
            debounce
            haverstable={0}
          />
          <InputField
            title="Tiering UI Value"
            value={tieringUiValue}
            onChange={e => {
              setTieringUiValue(e.target.value);
            }}
            placeholder="Enter Tiering UI Value"
            debounceTimeout={200}
            debounce
            haverstable={0}
          />
          <DownloadButton
            title="Add PMEO Mapping"
            style={{ marginTop: "1.25rem", fontSize: "1.25em" }}
            onClick={() => {
              addPmeoMapping();
              setPmeoValue("");
              setTieringUiValue("");
            }}
            disabled={
              !pmeoField || !pmeoValue || !tieringUiValue || disableAddPmeoMappingButton
            }
            status={buttonAddPmeoMapping}
          />
        </EqualColumns>
        {errorText ? (
          <div className="is-fullwidth has-text-centered">
            <TextEmphasis>{errorText}</TextEmphasis>
          </div>
        ) : null}
        <Accordion fluid styled>
          {/* Contract Type */}
          <Accordion.Title active={activeIndex === 0} index={0} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Contract Type
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 0}>
            {renderTable("Contract Type")}
          </Accordion.Content>

          {/* Division */}
          <Accordion.Title active={activeIndex === 1} index={1} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Division
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 1}>
            {renderTable("Division")}
          </Accordion.Content>

          {/* Sector */}
          <Accordion.Title active={activeIndex === 2} index={2} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Sector
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 2}>
            {renderTable("Sector")}
          </Accordion.Content>

          {/* Segment */}
          <Accordion.Title active={activeIndex === 3} index={3} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Segment
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 3}>
            {renderTable("Segment")}
          </Accordion.Content>
        </Accordion>
      </TitledBox>
    </>
  );
};

export default PMEOMDMapping;
