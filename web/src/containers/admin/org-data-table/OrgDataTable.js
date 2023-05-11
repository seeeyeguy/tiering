import React from "react";
import { TitledBox, EqualColumns, Column } from "@pmo-common/react-components";

import DownloadButton from "containers/admin/utils/components/DownloadButton";
import * as API from "containers/admin/utils/api";
import { sleep } from "containers/admin/utils/utils";
import styled from "styled-components";
import { BUTTON_STATE } from "components/Button";
import { InputField, SelectTable } from "components/StyledComponents";
import { UpdateOrgDataModal } from "containers/admin/org-data-table/UpdateOrgDataModal";
import WarningModal from "components/WarningModal.js";

const NoOrgDataFound = () => (
  <tr>
    <td colSpan={3}>
      <em>No Org data found in the database.</em>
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

const OrgDataTable = () => {
  const [buttonAddOrgData, setButtonAddOrgData] = React.useState(BUTTON_STATE.STANDBY);
  const [sector, setSector] = React.useState("");
  const [division, setDivision] = React.useState("");
  const [orgData, setOrgData] = React.useState([]);
  const [updateIndex, setUpdateIndex] = React.useState(null);
  const [deleteIndex, setDeleteIndex] = React.useState(null);
  const [renderUpdateModal, setRenderUpdateModal] = React.useState(false);
  const [renderDeleteModal, setRenderDeleteModal] = React.useState(false);
  const [errorText, setErrorText] = React.useState("");
  const [disableAddOrgDataButton, setDisableAddOrgDataButton] = React.useState(false);

  React.useEffect(() => {
    API.getOrgData().then(data => {
      if (data) {
        const orgData = data.map(m => ({
          id: m.id,
          sector: m.sector,
          division: m.division,
        }));

        setOrgData(m => [...m, ...orgData]);
      }
    });
  }, []);

  React.useEffect(() => {
    if (sector && division) {
      API.validateDuplicateOrgData(null, sector, division).then(data => {
        if (data === 200) {
          setDisableAddOrgDataButton(false);
          setErrorText("");
        } else if (data === 400) {
          setDisableAddOrgDataButton(true);
          setErrorText(`Org Data for Sector: '${sector}' and Division: '${division}'
          already exists.`);
        }
      });
    }
  }, [sector, division]);

  const updatedOrgData = (action, currentOrgData, orgDataId, sector, division) => {
    if (action === "ADD") {
      return [
        {
          id: orgDataId,
          sector: sector,
          division: division,
        },
        ...currentOrgData,
      ];
    }
    if (action === "UPDATE") {
      return currentOrgData.map(orgData => {
        if (orgData.id === orgDataId) {
          return {
            id: orgDataId,
            sector: sector,
            division: division,
          };
        }
        return orgData;
      });
    }
    if (action === "DELETE") {
      return currentOrgData.filter(orgData => orgData.id !== orgDataId);
    }
  };

  const upsertOrgData = (id, sector, division, deleteOrgData, action) => {
    API.upsertOrgData(id, sector, division, deleteOrgData)
      .then(async data => {
        if (data.id) {
          const currentOrgData = [...orgData];
          const newOrgData = updatedOrgData(
            action,
            currentOrgData,
            data.id,
            data.sector,
            data.division
          );
          setOrgData(newOrgData);
        }
        if (action === "ADD") {
          setButtonAddOrgData(BUTTON_STATE.PROCESS_SUCCESS);
          await sleep(2000);
          setButtonAddOrgData(BUTTON_STATE.STANDBY);
        }
      })
      .catch(async () => {
        if (action === "ADD") {
          setButtonAddOrgData(BUTTON_STATE.PROCESS_FAILED);
          await sleep(2000);
          setButtonAddOrgData(BUTTON_STATE.STANDBY);
        }
      });
  };

  const addOrgData = () => {
    if (sector && division) {
      upsertOrgData(null, sector, division, false, "ADD");
    }
  };

  const updateOrgData = (orgDataId, sector, division) => {
    if (orgDataId && sector && division) {
      upsertOrgData(orgDataId, sector, division, false, "UPDATE");
    }
  };

  const deleteOrgData = orgDataId => {
    if (orgDataId) {
      upsertOrgData(orgDataId, sector, division, true, "DELETE");
    }
  };

  const renderRows = () => {
    if (orgData?.length === 0) {
      return <NoOrgDataFound />;
    }
    return orgData.map((orgDataRow, i) => {
      return (
        <tr key={i}>
          <td>{orgDataRow.sector}</td>
          <td>{orgDataRow.division}</td>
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
              <UpdateOrgDataModal
                orgDataId={orgDataRow.id}
                sector={orgDataRow.sector}
                division={orgDataRow.division}
                visible={updateIndex === i}
                updateAction={(orgDataId, sector, division) => {
                  updateOrgData(orgDataId, sector, division);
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
                toDelete={
                  `Sector: ${orgDataRow.sector} Division: ${orgDataRow.division}` || ""
                }
                warningText="Confirm Org Data Deletion"
                visible={deleteIndex == i}
                deleteAction={() => {
                  deleteOrgData(orgDataRow.id);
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

  const renderTable = () => {
    return (
      <SelectTable>
        <thead>
          <tr>
            <th>Sector</th>
            <th>Division</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody style={{ maxHeight: "800px" }}>{renderRows()}</tbody>
      </SelectTable>
    );
  };

  return (
    <>
      <TitledBox title="Org Data Table">
        <Column>
          <span>
            <b>Org Data: </b>
            <ul>
              <li>
                To add new Org data, fill out the Sector and Division fields. Then press
                the "Add Org Data" button.
              </li>
              <li>
                To edit existing Org data, press the "Update" button next to the data,
                fill out all fields and confirm changes.
              </li>
              <li>
                To delete existing Org data, press the "Delete" button next to the data
                and confirm deletion.
              </li>
              <li>Note: No duplicate Sectors or Divisions are allowed.</li>
            </ul>
          </span>
          <br />
        </Column>
      </TitledBox>
      <TitledBox title="Org Data Table">
        <EqualColumns>
          <InputField
            title={"Sector"}
            value={sector}
            onChange={e => {
              setSector(e.target.value);
            }}
            placeholder="Enter Sector"
            debounceTimeout={100}
            debounce
            haverstable={0}
          />
          <InputField
            title="Division"
            value={division}
            onChange={e => {
              setDivision(e.target.value);
            }}
            placeholder="Enter Division"
            debounceTimeout={100}
            debounce
            haverstable={0}
          />
          <DownloadButton
            title="Add Org Data"
            style={{ marginTop: "1.25rem", fontSize: "1.25em" }}
            onClick={() => {
              addOrgData();
              setSector("");
              setDivision("");
            }}
            disabled={!sector || !division || disableAddOrgDataButton}
            status={buttonAddOrgData}
          />
        </EqualColumns>
        {errorText ? (
          <div className="is-fullwidth has-text-centered">
            <TextEmphasis>{errorText}</TextEmphasis>
          </div>
        ) : null}
        {renderTable()}
      </TitledBox>
    </>
  );
};

export default OrgDataTable;
