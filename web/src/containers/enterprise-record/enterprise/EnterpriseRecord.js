import React, { useCallback, useState, useEffect } from "react";
import "react-toastify/dist/ReactToastify.min.css";
import axios from "axios";

import { useAppSelector } from "appStore";
import Button, { BUTTON_STATE } from "components/Button";

import API from "utils/api";
import { GetIsAdmin } from "containers/api";

import CreateNewEnterpriseModal from "containers/enterprise-record/enterprise/CreateNewEnterpriseModal";
import EnterpriseInfo from "containers/enterprise-record/enterprise/EnterpriseInfo";
import EnterpriseTier from "containers/enterprise-record/enterprise/EnterpriseTier";
import EnterprisePaMapping from "containers/enterprise-record/enterprise/EnterprisePaMapping";
import { useEnterprise } from "containers/enterprise-record/enterprise/hooks/useEnterprise";
import { createEtrState } from "containers/enterprise-record/enterprise/enterpriseSlice";
import UserIdentification from "containers/score-calculator/calculator/UserIdentification";

import Comment from "containers/score-calculator/calculator/Comment";
import { extractEventValue } from "containers/score-calculator/calculator/helpers/extract";
import SelectSaveActionModal from "containers/score-calculator/calculator/SelectSaveActionModal";

const sleep = (ms = 3000) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

const EnterpriseRecord = ({ etr_id }) => {
  const { state, enterprise, oldName, mutations } = useEnterprise(etr_id);
  const user = useAppSelector(s => s.auth.user);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [newEtrModalVisible, setNewEtrModalVisible] = useState(false);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [saveNewRecordModalVisible, setSaveNewRecordModalVisible] = useState(false);
  const [saveBtnStatus, setSaveBtnStatus] = useState(BUTTON_STATE.STANDBY);
  const [showSaveReminder, setShowSaveReminder] = React.useState(false);
  const [forceCreateNew, setForceCreateNew] = useState(false);
  const [etrSaveSuccess, setEtrSaveSuccess] = useState(true);
  const [userIsAdmin, setUserIsAdmin] = React.useState(false);
  const [_mode, setMode] = React.useState(null);
  const [disableSaveAfterDelete, setDisableSaveAfterDelete] = React.useState(false);
  const [contractValueSaveReminder, setContractValueSaveReminder] = React.useState(
    false
  );
  const [disableContractValue, setDisableContractValue] = React.useState(false);

  /**
   * Callback function used to control
   * the disableContractValue state variable's
   * value from the child EnterprisePAMapping
   * component.
   */
  const disableContractValueCb = React.useCallback(
    value => {
      setDisableContractValue(value);
    },
    [setDisableContractValue]
  );

  /**
   * Callback function used to control
   * the contractValueSaveReminder state variable's
   * value from the child EnterprisePAMapping
   * component.
   */
  const contractValueSaveReminderCb = React.useCallback(
    value => {
      setContractValueSaveReminder(value);
    },
    [setContractValueSaveReminder]
  );
  // Update the URL when the enterprise record changes.
  useEffect(() => {
    // eslint-disable-next-line no-restricted-globals
    history.pushState(
      { etr_id: enterprise ?? "" },
      "Tiering",
      `/enterprise/${enterprise ?? ""}`
    );
  }, [enterprise]);

  React.useEffect(() => {
    axios.get(API.TIERING.v1.GET_MODE).then(resp => {
      setMode(resp.data.mode);
    });
    GetIsAdmin().then(resp => {
      setUserIsAdmin(resp.is_admin);
    });
  }, []);

  // Determine if search ETR records should be visible.
  useEffect(() => {
    if (!etr_id) {
      setSearchModalVisible(true);
    } else {
      setForceCreateNew(false);
    }
  }, [etr_id]);

  /**
   * Update a state property with the emitted value from an element change event.
   * @param key Enterprise state key.
   */
  const onEtrFieldChange = useCallback(
    key => event => {
      const newValue = extractEventValue(event, key);
      mutations.updateEtrState({ [key]: newValue });
    },
    [mutations]
  );

  /**
   * Determine if save button should be disabled.
   */
  const isSaveDisabled = () => {
    const { etr_name, etr_segment, etr_sector, etr_division, etr_tier } = state;

    if (!(state.id || forceCreateNew)) {
      console.log(`Disabling Save neither project nor forceCreateNew set!`);
      return true;
    }

    // Check for all required fields
    if (!etr_name) {
      console.log(`Disabling Save: Need ETR Name`);
      return true;
    }

    if (!etr_segment || !etr_sector || !etr_division) {
      console.log(`Disabling Save: Need org data`);
      return true;
    }

    if (!etr_tier) {
      console.log(`Disabling Save: Need ETR Tier`);
      return true;
    }

    if (!user) {
      console.log(`Disabling Save no one is logged in!`);
      return true;
    }

    return false;
  };

  const saveAsNewEnterprise = async () => {
    setSaveBtnStatus(BUTTON_STATE.PROCESSING);
    try {
      const result = await mutations
        .saveAsNewEnterprise({ ...state, enterprise, etr_last_edited_by: user })
        .unwrap();
      if (result.error) {
        if (result.error.status === 400) {
          setSaveBtnStatus(BUTTON_STATE.PROCESS_FAILED);
          setSaveNewRecordModalVisible(true);
          setEtrSaveSuccess(false);
        }
      } else {
        mutations.setPayload({ etr_id: result.etr_id });
        setSaveBtnStatus(BUTTON_STATE.SAVED);
        setEtrSaveSuccess(true);
      }
    } catch (err) {
      console.log(`Error occurred when saving new Enterprise record: ${err}`);
      setSaveBtnStatus(BUTTON_STATE.PROCESS_FAILED);
    } finally {
      setSaveModalVisible(false);
      await sleep(1500);
      setSaveBtnStatus(BUTTON_STATE.STANDBY);
    }
  };

  const saveEnterprise = async () => {
    setSaveBtnStatus(BUTTON_STATE.PROCESSING);
    try {
      const result = await mutations.saveEnterprise({
        ...state,
        enterprise,
        etr_last_edited_by: user,
      });
      if (result.error) {
        if (result.error.status === 400) {
          setSaveBtnStatus(BUTTON_STATE.PROCESS_FAILED);
          setSaveNewRecordModalVisible(true);
          setEtrSaveSuccess(false);
        }
      } else {
        setSaveBtnStatus(BUTTON_STATE.SAVED);
        setEtrSaveSuccess(true);
      }
    } catch (err) {
      console.log(`Error occurred when saving Enterprise record: ${err}`);
      setSaveBtnStatus(BUTTON_STATE.PROCESS_FAILED);
    } finally {
      await sleep(1500);
      setSaveBtnStatus(BUTTON_STATE.STANDBY);
    }
  };

  const saveToDatabase = async (forceNewProject = false) => {
    setSaveModalVisible(false);
    if (forceNewProject) {
      saveAsNewEnterprise();
    } else {
      saveEnterprise();
    }
    setContractValueSaveReminder(false);
  };

  const onSaveClicked = () => {
    if (enterprise !== null && oldName?.length > 0 && oldName !== state.etr_name) {
      setSaveModalVisible(true);
    } else {
      // Create a new ETR Record.
      saveToDatabase(enterprise === null);
    }
  };

  return (
    <>
      <div className="columns is-desktop">
        <div className="column">
          <EnterpriseInfo
            etrId={state.id}
            etrName={state.etr_name}
            forceCreateNew={forceCreateNew}
            initializeNewEtr={etrName => {
              // Clear state, set new values, and apply defaults
              const newState = createEtrState({
                etr_name: etrName,
                etr_last_edited_by: user,
              });
              mutations.updateEtrState(newState);
              setForceCreateNew(true);
              setSaveModalVisible(false);
              setSearchModalVisible(false);
              setSaveBtnStatus(BUTTON_STATE.STANDBY);
            }}
            loadExistingEtr={id => {
              mutations.setPayload({ etr_id: id });
            }}
            etrLastEditedTime={state.etr_last_edited_at}
            etrOnChange={opt => mutations.setPayload({ etr_id: opt })}
            etrIsActive={state.etr_is_active}
            setEtrIsActive={onEtrFieldChange("etr_is_active")}
            etrNumber={state.etr_number}
            division={state.etr_division}
            sector={state.etr_sector}
            segment={state.etr_segment}
            searchEtrModalVisible={searchModalVisible}
            setSearchEtrModalVisible={setSearchModalVisible}
            newEtrModalVisible={newEtrModalVisible}
            setNewEtrModalVisible={setNewEtrModalVisible}
            toggleVisibleModals={() => {
              setNewEtrModalVisible(open => !open);
              setSearchModalVisible(open => !open);
            }}
            userIsAdmin={userIsAdmin}
            showSaveReminder={showSaveReminder}
            setShowSaveReminder={setShowSaveReminder}
            onEtrFieldChange={onEtrFieldChange}
            setDisableSaveAfterDelete={setDisableSaveAfterDelete}
          />
          <EnterpriseTier
            etrTier={state.etr_tier}
            etrTotalContractValue={state.etr_total_contract_value}
            etrIsActive={state.etr_is_active}
            userIsAdmin={userIsAdmin}
            onEtrFieldChange={onEtrFieldChange}
            disableETRContractValue={disableContractValue}
          />
          <UserIdentification
            user={user}
            userOnChange={onEtrFieldChange("etr_last_edited_by")}
            project={state.etr_id}
            lastEditor={state.etr_last_edited_by}
            lastEditedAt={state.etr_last_edited_at}
          />
        </div>
        <div className="column" style={{ flexGrow: 2 }}>
          <EnterprisePaMapping
            etrNumber={state.etr_number}
            etrIsActive={state.etr_is_active}
            contractValueSaveReminder={contractValueSaveReminder}
            contractValueSaveReminderCbFunction={contractValueSaveReminderCb}
            disableContractValueCbFunction={disableContractValueCb}
          />
          <Comment
            comments={state.etr_comments}
            CommentOnChange={onEtrFieldChange("etr_comments")}
            commentType={"Enterprise"}
          />
        </div>
      </div>
      <CreateNewEnterpriseModal
        id="enterpriseinfo_create_modal"
        recordEtrName={state.etr_name}
        etrNameSaveSuccess={etrSaveSuccess}
        visible={saveNewRecordModalVisible}
        buttonCancelAction={() => {
          setSaveNewRecordModalVisible(false);
          setEtrSaveSuccess(true);
        }}
        initializeNewEtr={etrName => {
          // Clear state, set new values, and apply defaults
          const newState = createEtrState({
            etr_name: etrName,
            etr_last_edited_by: user,
          });
          mutations.updateEtrState(newState);
          setForceCreateNew(true);
          setSaveModalVisible(false);
          setSearchModalVisible(false);
          setSaveBtnStatus(BUTTON_STATE.STANDBY);
        }}
        loadExistingEtr={id => {
          mutations.setPayload({ etr_id: id });
        }}
        switchToSearchAction={() => {
          setSaveNewRecordModalVisible(open => !open);
          setSearchModalVisible(open => !open);
        }}
      />
      <Button
        id="etr_save_button"
        style={{ fontSize: "1.3em" }}
        disabled={isSaveDisabled() || disableSaveAfterDelete}
        onClick={() => {
          onSaveClicked();
          setShowSaveReminder(false);
        }}
        status={saveBtnStatus}
      >
        Save All Fields
      </Button>
      <SelectSaveActionModal
        visible={saveModalVisible}
        newName={state.etr_name}
        oldName={oldName || state.etr_name}
        buttonCancelAction={() => setSaveModalVisible(false)}
        buttonSaveAction={() => saveToDatabase()}
        buttonCreateAction={() => saveToDatabase(true)}
      />
    </>
  );
};

export default EnterpriseRecord;
