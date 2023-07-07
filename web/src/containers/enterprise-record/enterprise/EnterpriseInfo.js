/* eslint-disable no-nested-ternary */
import React from "react";
import styled from "styled-components";
import { TitledBox } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faPlus, faTrashAlt } from "@fortawesome/free-solid-svg-icons";

import { Select, InfoField } from "components/StyledComponents";
import WarningModal from "components/WarningModal";
import { getOrgData } from "containers/admin/utils/api";
import * as API from "containers/enterprise-record/enterprise/api.js";
import EnterpriseActiveToggle from "containers/enterprise-record/enterprise/EnterpriseActiveToggle";
import SelectEnterpriseModal from "containers/enterprise-record/enterprise/SelectEnterpriseModal";
import CreateNewEnterpriseModal from "containers/enterprise-record/enterprise/CreateNewEnterpriseModal";
import * as TIP from "containers/score-calculator/calculator/ToolTipText";
import { makeSelectOptions } from "utils/fieldHelpers";

const DeleteButton = styled.button`
  position: absolute !important;
  right: 0.75em !important;
  top: 2.75em !important;
  width: fit-content;
  border: none !important;
  background-color: transparent !important;
  &:disabled {
    color: var(--color-light-grey-darker) !important;
  }
`;

const TopRightHoverable = styled.div`
  position: absolute;
  top: 1rem;
  right: 1.5rem;
  color: var(--color-stealth);
  font-weight: bold;
  label {
    color: var(--color-stealth-lighter);
    font-weight: bold;
    white-space: nowrap;

    &:hover {
      color: var(--color-data-blue);
    }
  }
`;

const segmentOptions = [{ value: "SAS", label: "SAS" }];

const EnterpriseInfo = ({
  etrId,
  etrName,
  initializeNewEtr,
  loadExistingEtr,
  etrOnChange,
  etrIsActive,
  setEtrIsActive,
  etrNumber,
  division,
  sector,
  segment,
  searchEtrModalVisible,
  setSearchEtrModalVisible,
  newEtrModalVisible,
  setNewEtrModalVisible,
  toggleVisibleModals,
  userIsAdmin,
  showSaveReminder,
  setShowSaveReminder,
  onEtrFieldChange,
  setDisableSaveAfterDelete,
}) => {
  const [orgData, setOrgData] = React.useState([]);
  const [sectors, setSectors] = React.useState(/** @type {string[]} */ ([]));
  const [divisions, setDivisions] = React.useState([]);
  const [deleteModalVisible, setDeleteModalVisible] = React.useState(false);
  const [etrDeleted, setEtrDeleted] = React.useState(false);

  React.useEffect(() => {
    getOrgData().then(data => {
      if (data) {
        const orgData = Object.values(data).map(value => ({
          id: value.id,
          sector: value.sector,
          division: value.division,
        }));

        setOrgData(m => [...m, ...orgData]);
      }
    });
  }, []);

  React.useEffect(() => {
    if (segment) {
      setSectors([...new Set(orgData.map(data => data.sector))]);
    }
  }, [segment, orgData]);

  React.useEffect(() => {
    if (sector) {
      setDivisions([
        ...new Set(
          orgData
            .filter(data => data.sector === sector)
            .map(filteredData => filteredData.division)
        ),
      ]);
    }
  }, [sector, segment, orgData]);

  return (
    <TitledBox
      title="Enterprise Record Identification"
      style={{ position: "relative" }}
    >
      {/* Controls to open Modal */}
      <TopRightHoverable>
        <label
          id="enterpriseinfo_create_new"
          onClick={() => setNewEtrModalVisible(true)}
        >
          Create New <FontAwesomeIcon icon={faPlus} />
        </label>{" "}
        |{" "}
        <label
          id="enterpriseinfo_search"
          onClick={() => setSearchEtrModalVisible(true)}
        >
          Search <FontAwesomeIcon icon={faSearch} />
        </label>
      </TopRightHoverable>
      {/* Select Enterprise Record Modal */}
      <SelectEnterpriseModal
        id="enterpriseinfo_select_modal"
        visible={searchEtrModalVisible}
        buttonCancelAction={() => setSearchEtrModalVisible(false)}
        switchToCreateAction={toggleVisibleModals}
        setEnterpriseRecord={etrOnChange}
        setEtrDeleted={setEtrDeleted}
        setDisableSaveAfterDelete={setDisableSaveAfterDelete}
      />
      {/* New Enterprise Record Modal */}
      <CreateNewEnterpriseModal
        id="enterpriseinfo_create_modal"
        recordEtrName={etrName}
        etrNameSaveSuccess={true}
        visible={newEtrModalVisible}
        buttonCancelAction={() => setNewEtrModalVisible(false)}
        initializeNewEtr={initializeNewEtr}
        loadExistingEtr={loadExistingEtr}
        switchToSearchAction={toggleVisibleModals}
        setEtrDeleted={setEtrDeleted}
        setDisableSaveAfterDelete={setDisableSaveAfterDelete}
      />
      {/* Rest of page/original component */}
      <div className="columns is-mobile">
        <div className="column" style={{ position: "relative" }}>
          <InfoField
            id="enterpriseinfo_enterprise_name"
            title="Enterprise Name"
            hoverText={TIP.enterpriseNameToolTip}
            className={etrId && !etrName ? "is-invalid" : ""}
            value={etrName || ""}
            onChange={onEtrFieldChange("etr_name")}
            debounce
            disabled={!userIsAdmin || !etrIsActive}
            data-testid="enterpriseinfo_enterprise_name"
          />
          {userIsAdmin ? (
            <DeleteButton
              id="enterpriseinfo_delete_button"
              className="button is-inverted is-danger"
              onClick={() => {
                setDeleteModalVisible(true);
              }}
              disabled={!etrId || etrDeleted}
              tabIndex="-1"
              data-testid="enterpriseinfo_delete_button"
            >
              <FontAwesomeIcon icon={faTrashAlt} />
              &nbsp;
            </DeleteButton>
          ) : (
            <></>
          )}
          <WarningModal
            id="enterpriseinfo_delete_modal"
            toDelete={etrName || ""}
            warningText="Really Delete Enterprise Record?"
            visible={deleteModalVisible}
            deleteAction={() => {
              setEtrIsActive(false);
              setEtrDeleted(true);
              setDisableSaveAfterDelete(true);
              API.deleteEtrRecord(etrId)
                .then(() => setDeleteModalVisible(false))
                .then(() => setSearchEtrModalVisible(true));
            }}
            buttonCancelAction={() => setDeleteModalVisible(false)}
            data-testid="enterpriseinfo_delete_modal"
          />
        </div>
        <div className="column is-4">
          <EnterpriseActiveToggle
            etrIsActive={etrIsActive}
            setEtrIsActive={setEtrIsActive}
            etrName={etrName}
            userIsAdmin={userIsAdmin}
            showSaveReminder={showSaveReminder}
            setShowSaveReminder={setShowSaveReminder}
            disableAfterDelete={etrDeleted}
          />
        </div>
      </div>
      <InfoField
        id="enterpriseinfo_etr_number"
        hoverText={TIP.enterpriseIdToolTip}
        placeholder={"Generated on save"}
        title="Enterprise ID"
        value={etrNumber || ""}
        onChange={onEtrFieldChange("etr_number")}
        style={{ textTransform: "uppercase" }}
        debounce
        disabled={true}
        data-testid="enterpriseinfo_etr_number"
      />
      <Select
        id="enterpriseinfo_segment"
        className={segment ? "" : "is-invalid"}
        isClearable={false}
        title="Segment"
        options={segmentOptions}
        value={{
          label: segment,
          value: segment,
        }}
        onChange={onEtrFieldChange("etr_segment")}
        isDisabled={!userIsAdmin || !etrIsActive}
        data-testid="enterpriseinfo_segment"
      />
      <Select
        id="enterpriseinfo_sector"
        className={sector ? "" : "is-invalid"}
        isClearable={false}
        title="Sector"
        options={makeSelectOptions(sectors)}
        value={{
          label: sector,
          value: sector,
        }}
        onChange={onEtrFieldChange("etr_sector")}
        isDisabled={!userIsAdmin || !etrIsActive}
        data-testid="enterpriseinfo_sector"
      />
      <Select
        id="enterpriseinfo_division"
        className={division ? "" : "is-invalid"}
        isClearable={false}
        title="Division"
        options={makeSelectOptions(divisions)}
        maxMenuHeight={5000}
        value={{
          label: division,
          value: division,
        }}
        onChange={onEtrFieldChange("etr_division")}
        isDisabled={!userIsAdmin || !etrIsActive}
        data-testid="enterpriseinfo_division"
      />
    </TitledBox>
  );
};

export default EnterpriseInfo;
