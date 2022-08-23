import React from "react";
import { TitledBox, EqualColumns, Column } from "@pmo-common/react-components";

import { BUTTON_STATE } from "components/Button";

import DateRangePicker from "components/DateRangePicker";
import DownloadButton from "containers/admin/utils/components/DownloadButton";
import FormatErrorModal from "containers/admin/crm-mapping/FormatErrorModal";
import * as API from "containers/admin/utils/api";
import { sleep } from "containers/admin/utils/utils";
import styled from "styled-components";
import { Accordion, Icon } from "semantic-ui-react";
import { Select, InputField } from "components/StyledComponents";
import { UpdateCRMMappingModal } from "containers/admin/crm-mapping/UpdateCRMMappingModal";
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

const options = [
  { value: "Award Type", label: "Award Type" },
  { value: "Business Arrangement", label: "Business Arrangement" },
  { value: "Contract Type", label: "Contract Type" },
  { value: "Division", label: "Division" },
  { value: "Sector", label: "Sector" },
  { value: "Segment", label: "Segment" },
  { value: "Sole Source", label: "Sole Source" },
];

const getLastWeek = () => {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  date.setHours(0);
  date.setMinutes(0);
  date.setSeconds(0);
  return date;
};

const earliestDate = new Date(2021, 0, 1);
const today = new Date();

const CRMMapping = () => {
  const [formatErr, setFormatErr] = React.useState("pending");
  const [
    buttonCRMMappingExportStatus,
    setButtonCRMMappingExportStatus,
  ] = React.useState(BUTTON_STATE.STANDBY);
  const [buttonUnmappedCRMDivisions, setButtonUnmappedCRMDivisions] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [buttonAddCrmMapping, setButtonAddCrmMapping] = React.useState(
    BUTTON_STATE.STANDBY
  );
  const [startDate, setStartDate] = React.useState(getLastWeek());
  const [endDate, setEndDate] = React.useState(today);
  const [crmField, setCrmField] = React.useState("Award Type");
  const [crmValue, setCrmValue] = React.useState("");
  const [tieringUiValue, setTieringUiValue] = React.useState("");
  const [crmMappings, setCrmMappings] = React.useState([]);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [updateIndex, setUpdateIndex] = React.useState(null);
  const [deleteIndex, setDeleteIndex] = React.useState(null);
  const [renderUpdateModal, setRenderUpdateModal] = React.useState(false);
  const [renderDeleteModal, setRenderDeleteModal] = React.useState(false);

  React.useEffect(() => {
    API.getCRMMappings().then(data => {
      if (data) {
        const crmMappings = data.map(m => ({
          id: m.id,
          crmField: m.crm_field,
          crmValue: m.crm_value,
          tieringUiValue: m.tiering_ui_value,
        }));

        setCrmMappings(m => [...m, ...crmMappings]);
      }
    });
  }, []);

  const formatErrorDismiss = () => {
    setFormatErr("pending");
  };

  const setActiveTab = (_, titleProps) => {
    const { index } = titleProps;
    setActiveIndex(ai => (ai === index ? -1 : index));
  };

  const downloadCRMMappingExport = () => {
    console.log("Downloading CRMMapping");
    setButtonCRMMappingExportStatus(BUTTON_STATE.PROCESSING);
    API.getCRMMappingsExport()
      .then(() => setButtonCRMMappingExportStatus(BUTTON_STATE.PROCESS_STARTED))
      .then(async () => await sleep(2000))
      .then(() => setButtonCRMMappingExportStatus(BUTTON_STATE.STANDBY))
      .catch(async err => {
        console.error(`ERROR: ${err}`);
        setButtonCRMMappingExportStatus(BUTTON_STATE.PROCESS_FAILED);
        await sleep(2000);
        setButtonCRMMappingExportStatus(BUTTON_STATE.STANDBY);
      });
  };

  const emailUnmappedCRMDivisions = () => {
    console.log("Detecting unmapped CRM divisions");
    setButtonUnmappedCRMDivisions(BUTTON_STATE.PROCESS_STARTED);
    API.getUnmappedCRMDivisions(startDate, endDate)
      .then(async () => await sleep(2000))
      .then(() => setButtonUnmappedCRMDivisions(BUTTON_STATE.STANDBY))
      .catch(async err => {
        console.log(err);
        if (err.response.status === 400) {
          setButtonUnmappedCRMDivisions(BUTTON_STATE.DATE_ERROR);
        } else {
          setButtonUnmappedCRMDivisions(BUTTON_STATE.PROCESS_FAILED);
        }
        await sleep(2000);
        setButtonUnmappedCRMDivisions(BUTTON_STATE.STANDBY);
      });
  };

  const updatedCrmMappings = (
    action,
    currentMappings,
    mappingId,
    crmField,
    crmValue,
    tieringUiValue
  ) => {
    if (action === "ADD") {
      return [
        {
          id: mappingId,
          crmField: crmField,
          crmValue: crmValue,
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
            crmField: crmField,
            crmValue: crmValue,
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

  const upsertCrmMapping = (
    id,
    crmField,
    crmValue,
    tieringUiValue,
    deleteMapping,
    action
  ) => {
    API.upsertCRMMapping(id, crmField, crmValue, tieringUiValue, deleteMapping)
      .then(async data => {
        if (data.id) {
          const currentMappings = [...crmMappings];
          const newCrmMappings = updatedCrmMappings(
            action,
            currentMappings,
            data.id,
            data.crmField,
            data.crmValue,
            data.tieringUiValue
          );
          setCrmMappings(newCrmMappings);
        }
        if (action === "ADD") {
          setButtonAddCrmMapping(BUTTON_STATE.PROCESS_SUCCESS);
          await sleep(2000);
          setButtonAddCrmMapping(BUTTON_STATE.STANDBY);
        }
      })
      .catch(async () => {
        if (action === "ADD") {
          setButtonAddCrmMapping(BUTTON_STATE.PROCESS_FAILED);
          await sleep(2000);
          setButtonAddCrmMapping(BUTTON_STATE.STANDBY);
        }
      });
  };

  const addCrmMapping = () => {
    if (crmField && crmValue && tieringUiValue) {
      upsertCrmMapping(null, crmField, crmValue, tieringUiValue, false, "ADD");
    }
  };

  const updateCrmMapping = (mappingId, crmField, crmValue, tieringUiValue) => {
    if (mappingId && crmField && crmValue && tieringUiValue) {
      upsertCrmMapping(mappingId, crmField, crmValue, tieringUiValue, false, "UPDATE");
    }
  };

  const deleteCrmMapping = mappingId => {
    if (mappingId) {
      upsertCrmMapping(mappingId, crmField, crmValue, tieringUiValue, true, "DELETE");
    }
  };

  const renderRows = mappings => {
    if (mappings?.length === 0) {
      return <NoMappingsFound />;
    }
    return mappings.map((mapping, i) => {
      return (
        <tr key={i}>
          <td>{mapping.crmValue}</td>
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
              <UpdateCRMMappingModal
                mappingId={mapping.id}
                crmField={mapping.crmField}
                crmValue={mapping.crmValue}
                tieringUiValue={mapping.tieringUiValue}
                options={options}
                visible={updateIndex === i}
                updateAction={(mappingId, crmField, crmValue, tieringUiValue) => {
                  updateCrmMapping(mappingId, crmField, crmValue, tieringUiValue);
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
                toDelete={mapping.crmValue || ""}
                warningText="Confirm Mapping Deletion"
                visible={deleteIndex == i}
                deleteAction={() => {
                  deleteCrmMapping(mapping.id);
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

  const renderTable = crmField => {
    return (
      <SelectTable>
        <thead>
          <tr>
            <th>CRM Value</th>
            <th>Tiering UI Value</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody style={{ maxHeight: "800px" }}>
          {renderRows(crmMappings.filter(mapping => mapping.crmField === crmField))}
        </tbody>
      </SelectTable>
    );
  };

  return (
    <>
      <TitledBox title="CRM Mapping Tables">
        <Column>
          <span>
            <b>CRM Mappings: </b>
            <ul>
              <li>
                To add a new CRM Mapping, fill out the CRM Field, CRM Value, and Tiering
                UI Value fields. Then press the "Add CRM Mapping" button.
              </li>
              <li>
                To edit a CRM Mapping, press the "Update" button next to the mapping,
                fill out all fields and confirm changes.
              </li>
              <li>
                To delete a CRM Mapping, press the "Delete" button next to the mapping
                and confirm deletion.
              </li>
              <li>Note: Only one mapping per CRM Value is allowed.</li>
            </ul>
          </span>
          <br />
          <p>
            <b>Export CRM Mapping: </b>
            Exports the current CRM-Tiering mappings.
          </p>
          <b>Email Unmapped Divisions: </b>
          Emails a list of unmapped divisions in the given date range.
          <ul>
            <li>Note: Long date ranges will take a long time to process.</li>
            <li>Set the start date before the end date.</li>
          </ul>
        </Column>
      </TitledBox>
      <TitledBox title="CRM Mappings Table">
        <EqualColumns>
          <Select
            title={"CRM Field"}
            value={{ value: crmField, label: crmField }}
            onChange={opt => {
              setCrmField(opt.value);
            }}
            options={options}
            isClearable={false}
          />
          <InputField
            title="CRM Value"
            value={crmValue}
            onChange={e => {
              setCrmValue(e.target.value);
            }}
            placeholder="Enter CRM value"
            debounceTimeout={200}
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
            title="Add CRM Mapping"
            onClick={() => {
              addCrmMapping();
              setCrmValue("");
              setTieringUiValue("");
            }}
            disabled={!crmField || !crmValue || !tieringUiValue}
            status={buttonAddCrmMapping}
          />
        </EqualColumns>
        <Accordion fluid styled>
          {/* Award Type */}
          <Accordion.Title active={activeIndex === 0} index={0} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Award Type
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 0}>
            {renderTable("Award Type")}
          </Accordion.Content>

          {/* Business Arrangement */}
          <Accordion.Title active={activeIndex === 1} index={1} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Business Arrangement
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 1}>
            {renderTable("Business Arrangement")}
          </Accordion.Content>

          {/* Contract Type */}
          <Accordion.Title active={activeIndex === 2} index={2} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Contract Type
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 2}>
            {renderTable("Contract Type")}
          </Accordion.Content>

          {/* Division */}
          <Accordion.Title active={activeIndex === 3} index={3} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Division
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 3}>
            {renderTable("Division")}
          </Accordion.Content>

          {/* Sector */}
          <Accordion.Title active={activeIndex === 4} index={4} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Sector
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 4}>
            {renderTable("Sector")}
          </Accordion.Content>

          {/* Segment */}
          <Accordion.Title active={activeIndex === 5} index={5} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Segment
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 5}>
            {renderTable("Segment")}
          </Accordion.Content>

          {/* Sole Source */}
          <Accordion.Title active={activeIndex === 6} index={6} onClick={setActiveTab}>
            <Icon name="dropdown" />
            Sole Source
          </Accordion.Title>
          <Accordion.Content active={activeIndex === 6}>
            {renderTable("Sole Source")}
          </Accordion.Content>
        </Accordion>
      </TitledBox>
      {formatErr !== "pending" ? (
        <FormatErrorModal
          visible={true}
          errString={formatErr}
          buttonOkAction={formatErrorDismiss}
        />
      ) : (
        <div></div>
      )}
      <br />
      <DownloadButton
        title="Export CRM Mapping"
        downloadButtonOnClick={downloadCRMMappingExport}
        status={buttonCRMMappingExportStatus}
      />
      <Column>
        <DateRangePicker
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          earliestDate={earliestDate}
          latestDate={today}
        />
      </Column>
      <DownloadButton
        title="Email Unmapped Divisions"
        color="is-info"
        downloadButtonOnClick={emailUnmappedCRMDivisions}
        status={buttonUnmappedCRMDivisions}
      />
    </>
  );
};

export default CRMMapping;
