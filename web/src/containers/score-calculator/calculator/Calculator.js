/* eslint-disable camelcase */
/* eslint-disable react/no-unused-state */
import React, { useCallback, useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";

import { useAppSelector } from "appStore";
import Button, { BUTTON_STATE } from "../../../components/Button";
import { extractEventValue } from "./helpers/extract";
import ProjectInfo from "./ProjectInfo";
import CostField, { PROJECT_TYPE } from "./CostFields";
import ProjectStatus from "./ProjectStatus";
import ProposalProjectStatus from "./ProposalProjectStatus";
import Overrides from "./Overrides";
import ResultsSection from "./ResultsSection";
import UserIdentification from "./UserIdentification";
import SelectSaveActionModal from "./SelectSaveActionModal";
import Comment from "./Comment";
import { getDefaultProjectOptions, getDefaultProposalOptions } from "./dropdowns";
import { useDropdowns } from "./hooks/useDropdowns";
import { useCalculator } from "./hooks/useCalculator";
import { createState } from "./calcSlice";
import {
  validateCostRevenue,
  validateOverride,
  validateRequiredProperties,
} from "./helpers/validate";

const sleep = (ms = 3000) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

const Calculator = ({ project_id }) => {
  const { state, project, oldName, tiering, mutations } = useCalculator(project_id);
  const { projectDropdowns, proposalDropdowns } = useDropdowns();
  const user = useAppSelector(s => s.auth.user);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [newProjectModalVisible, setNewProjectModalVisible] = useState(false);
  const [saveBtnStatus, setSaveBtnStatus] = useState(BUTTON_STATE.STANDBY);
  const [isActiveBtnStatus, setIsActiveBtnStatus] = useState(BUTTON_STATE.STANDBY);
  const [forceCreateNew, setForceCreateNew] = useState(false);

  // Update the URL when the project changes.
  useEffect(() => {
    // eslint-disable-next-line no-restricted-globals
    history.pushState(
      { project_id: project ?? "" },
      "Tiering",
      `/score-calculator/${project ?? ""}`
    );
  }, [project]);

  useEffect(() => {
    if (!project_id) {
      setSearchModalVisible(true);
    } else {
      setForceCreateNew(false);
    }
  }, [project_id]);

  /**
   * Update a state property with the emitted value from an element change event.
   * @param key Calculator state key.
   */
  const onFieldChange = useCallback(
    key => event => {
      const newValue = extractEventValue(event, key);
      mutations.updateState(key, newValue);
    },
    [mutations]
  );

  /**
   * Determine if save button should be disabled.
   */
  const isSaveDisabled = () => {
    const { pa_number, project_type } = state;

    if (!(state.id || forceCreateNew)) {
      console.log(`Disabling Save neither project nor forceCreateNew set!`);
      return true;
    }

    // Check for all required fields
    let result = validateRequiredProperties(state);
    if (!result.valid) {
      console.log(`Disabling Save: ${result.message}`);
      return true;
    }

    if (!user) {
      console.log(`Disabling Save no one is logged in!`);
      return true;
    }

    if (!pa_number && project_type !== PROJECT_TYPE.PROPOSAL) {
      console.log(`Disabling Save because PA (required) is blank!`);
      return true;
    }

    // Validate cost revenue fields
    result = validateCostRevenue(state);
    if (!result.valid) {
      console.log(`Disabling Save: ${result.message}`);
      return true;
    }

    // If override tier provided, ensure a justification is provided as well.
    result = validateOverride(state);
    if (!result.valid) {
      console.log(`Disabling Save: ${result.message}`);
      return true;
    }
    return false;
  };

  const saveAsNewTiering = async () => {
    setSaveBtnStatus(BUTTON_STATE.PROCESSING);
    try {
      const result = await mutations
        .saveAsNewTiering({ ...state, project, last_edited_by: user })
        .unwrap();
      mutations.setPayload({ project_id: result.id });
      setSaveBtnStatus(BUTTON_STATE.SAVED);
    } catch (err) {
      setSaveBtnStatus(BUTTON_STATE.PROCESS_FAILED);
    } finally {
      setSaveModalVisible(false);
      await sleep(1500);
      setSaveBtnStatus(BUTTON_STATE.STANDBY);
    }
  };

  const saveTiering = async () => {
    setSaveBtnStatus(BUTTON_STATE.PROCESSING);
    try {
      await mutations.saveTiering({ ...state, project, last_edited_by: user });
      setSaveBtnStatus(BUTTON_STATE.SAVED);
    } catch {
      setSaveBtnStatus(BUTTON_STATE.PROCESS_FAILED);
    } finally {
      await sleep(1500);
      setSaveBtnStatus(BUTTON_STATE.STANDBY);
    }
  };

  const saveToDatabase = async (forceNewProject = false) => {
    setSaveModalVisible(false);
    if (forceNewProject) {
      saveAsNewTiering();
    } else {
      saveTiering();
    }
  };

  const onSaveClicked = () => {
    // If a known project is loaded (i.e. ID is not null) and the project name has
    // changed, confirm rename/new project operation
    if (project !== null && oldName?.length > 0 && oldName !== state.proj_description) {
      setSaveModalVisible(true);
    } else {
      // If project is unknown create a new one
      saveToDatabase(project === null);
    }
  };

  return (
    <>
      <div className="columns is-desktop">
        <div className="column">
          <ProjectInfo
            project={state.id}
            projectName={state.proj_description}
            forceCreateNew={forceCreateNew}
            initializeNewProject={(name, pa, type, crm) => {
              // Clear state, set new values, and apply defaults
              const newState = createState({
                proj_description: name,
                pa_number: pa,
                opportunity_id: crm,
                project_type: type,
                last_edited_by: user,
                ...getDefaultProjectOptions(projectDropdowns),
                ...getDefaultProposalOptions(proposalDropdowns),
              });
              mutations.updateState(newState);
              setForceCreateNew(true);
              setSaveModalVisible(false);
              setSearchModalVisible(false);
              setIsActiveBtnStatus(BUTTON_STATE.STANDBY);
              setSaveBtnStatus(BUTTON_STATE.STANDBY);
            }}
            loadProjectByNameAndPAOrCrm={(name, pa, crm) => {
              if (state.project_type === PROJECT_TYPE.PROPOSAL) {
                mutations.setPayload({ opportunity_id: crm });
              } else {
                mutations.setPayload({ proj_description: name, pa_number: pa });
              }
            }}
            projectLastEditedTime={state.last_edited_at}
            projectOnChange={opt => mutations.setPayload({ project_id: opt })}
            isActive={state.is_active}
            activityButtonLocked={state.is_active_locked}
            setActive={onFieldChange("is_active")}
            setActivityButtonLocked={onFieldChange("is_active_locked")}
            toggleIsActive={() => {
              // If transitioning from active --> inactive, also trigger a save.
              setIsActiveBtnStatus(BUTTON_STATE.PROCESSING);
              if (state.is_active) {
                mutations
                  .markInactive({ project: state.id, user })
                  .unwrap()
                  .then(() => {
                    toast.success(
                      `${state.proj_description} (${state.pa_number}) has been marked inactive.`
                    );
                  })
                  .finally(() => {
                    setIsActiveBtnStatus(BUTTON_STATE.STANDBY);
                  });
              } else {
                // Just flip state, no save
                mutations.updateState("is_active", !state.is_active);
                setIsActiveBtnStatus(BUTTON_STATE.STANDBY);
              }
            }}
            toggleState={isActiveBtnStatus}
            paNumber={state.pa_number}
            opCrmID={state.opportunity_id}
            sector={state.sector}
            setSector={opt => mutations.updateState({ sector: opt })}
            segment={state.segment}
            setSegment={opt => mutations.updateState({ segment: opt })}
            projectType={state.project_type}
            division={state.division}
            setDivision={opt => mutations.updateState({ division: opt })}
            majorProgram={state.mp}
            businessUnit={state.business_unit}
            searchProjectsModalVisible={searchModalVisible}
            setSearchProjectsModalVisible={setSearchModalVisible}
            newProjectModalVisible={newProjectModalVisible}
            setNewProjectModalVisible={setNewProjectModalVisible}
            toggleVisibleModals={() => {
              setNewProjectModalVisible(open => !open);
              setSearchModalVisible(open => !open);
            }}
            programManager={state.program_manager}
            bdManager={state.bd_manager}
            contractsManager={state.contracts_manager}
            financeManager={state.finance_manager}
            startDate={state.start_date}
            endDate={state.end_date}
            contractValue={state.contract_value}
            onFieldChange={onFieldChange}
          />
          <CostField
            project={state.id}
            projectType={state.project_type}
            iradCost={state.irad_current_fy_cost?.toString()}
            iradCostOnChange={onFieldChange("irad_current_fy_cost")}
            programRevenue={state.annual_revenue_in_millions?.toString()}
            programRevenueOnChange={onFieldChange("annual_revenue_in_millions")}
            programOI={state.annual_oi_annual_gross_margin_in_millions?.toString()}
            programOIOnChange={onFieldChange(
              "annual_oi_annual_gross_margin_in_millions"
            )}
            forceCreateNew={forceCreateNew}
          />

          <UserIdentification
            user={user}
            userOnChange={onFieldChange("last_edited_by")}
            project={state.id}
            lastEditor={state.last_edited_by}
            lastEditedAt={state.last_edited_at}
          />
        </div>
        <div className="column" style={{ flexGrow: 10 }}>
          {state.project_type === PROJECT_TYPE.PROPOSAL ? (
            <ProposalProjectStatus
              // Project Name - For purposes of validating dropdowns
              project={state.id}
              projectName={state.proj_description}
              // Sector - For purposes of validating strategic importance field
              sector={state.sector}
              proposalContractType={state.proposal_contract_type}
              strategicImportance={state.strategic_importance}
              programType={state.program_type}
              solutionType={state.solution_type}
              soleSource={state.sole_source}
              l3HarrisRole={state.l3harris_role}
              strategicBeachhead={state.strategic_beachhead}
              opportunityType={state.opportunity_type}
              // onFieldChange used for onChange method for all previous props
              onFieldChange={onFieldChange}
              forceCreateNew={forceCreateNew}
            />
          ) : (
            <ProjectStatus
              // Project Name - For purposes of validating dropdowns
              project={state.id}
              contractType={state.contract_type}
              customer={state.customer}
              dependency={state.dependency}
              mr={state.mr}
              schedule={state.schedule}
              strategic={state.strategic}
              sub_k_sc={state.sub_k_sc}
              technical={state.technical}
              forceCreateNew={forceCreateNew}
              // onFieldChange used for onChange method for all previous props
              onFieldChange={onFieldChange}
            />
          )}
          <ResultsSection
            project_type={state.project_type}
            impact={tiering?.impact}
            risk={tiering?.risk}
            tier={tiering?.tier}
            finalTier={tiering?.final_tier}
          />
          <Comment
            comments={state.comments}
            CommentOnChange={onFieldChange("comments")}
          />
          <Overrides
            proposedTier={state.proposed_tier}
            proposedTierJustification={state.proposed_tier_justification}
            overrideTier={state.override_tier}
            onFieldChange={onFieldChange}
          />
        </div>
      </div>
      <Button
        style={{ fontSize: "1.3em" }}
        disabled={isSaveDisabled()}
        onClick={onSaveClicked}
        status={saveBtnStatus}
      >
        Save to Database
      </Button>
      <ToastContainer />
      {/* Passing `true` to saveToDatabase forces API to create a
            new row rather than editing the existing one.      */}
      <SelectSaveActionModal
        visible={saveModalVisible}
        newName={state.proj_description}
        oldName={oldName || state.proj_description}
        buttonCancelAction={() => setSaveModalVisible(false)}
        buttonSaveAction={() => saveToDatabase()}
        buttonCreateAction={() => saveToDatabase(true)}
      />
    </>
  );
};

export default Calculator;
