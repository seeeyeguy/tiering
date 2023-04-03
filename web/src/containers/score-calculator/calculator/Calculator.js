/* eslint-disable camelcase */
/* eslint-disable react/no-unused-state */
import React, { useCallback, useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";

import { useAppSelector } from "appStore";
import Button, { BUTTON_STATE } from "components/Button";
import { extractEventValue } from "containers/score-calculator/calculator/helpers/extract";
import ProjectInfo from "containers/score-calculator/calculator/ProjectInfo";
import CostField, {
  PROJECT_TYPE,
} from "containers/score-calculator/calculator/CostFields";
import ProjectStatus from "containers/score-calculator/calculator/ProjectStatus";
import ProposalProjectStatus from "containers/score-calculator/calculator/ProposalProjectStatus";
import Overrides from "containers/score-calculator/calculator/Overrides";
import ResultsSection from "containers/score-calculator/calculator/ResultsSection";
import UserIdentification from "containers/score-calculator/calculator/UserIdentification";
import SelectSaveActionModal from "containers/score-calculator/calculator/SelectSaveActionModal";
import CreateNewProjectModal from "containers/score-calculator/calculator/CreateNewProjectModal.js";
import Comment from "containers/score-calculator/calculator/Comment";
import {
  getDefaultProjectOptions,
  getDefaultProposalOptions,
} from "containers/score-calculator/calculator/dropdowns";
import { useDropdowns } from "containers/score-calculator/calculator/hooks/useDropdowns";
import { useCalculator } from "containers/score-calculator/calculator/hooks/useCalculator";
import { useTiering } from "containers/score-calculator/calculator/hooks/useTiering";
import { createState } from "containers/score-calculator/calculator/calcSlice";
import {
  validateCostRevenue,
  validateOverride,
  validateRequiredProperties,
} from "containers/score-calculator/calculator/helpers/validate";

const sleep = (ms = 3000) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

const Calculator = ({ project_id }) => {
  const { state, project, oldName, mutations } = useCalculator(project_id);
  const tiering = useTiering();
  const { proposalDropdowns } = useDropdowns();
  const user = useAppSelector(s => s.auth.user);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [newProjectModalVisible, setNewProjectModalVisible] = useState(false);
  const [saveNewProjectModalVisible, setSaveNewProjectModalVisible] = useState(false);
  const [saveBtnStatus, setSaveBtnStatus] = useState(BUTTON_STATE.STANDBY);
  const [isActiveBtnStatus, setIsActiveBtnStatus] = useState(BUTTON_STATE.STANDBY);
  const [forceCreateNew, setForceCreateNew] = useState(false);
  const [paSaveSuccess, setPaSaveSuccess] = useState(true);
  const [crmSaveSuccess, setCrmSaveSuccess] = useState(true);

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

    // If override tier provided, ensure a justification is provided as well.
    result = validateOverride(state);
    if (!result.valid) {
      console.log(`Disabling Save: ${result.message}`);
      return true;
    }
    return false;
  };

  const finalTierValue = () => {
    if (state.override_tier) {
      return state.override_tier;
    } else if (state.proposed_tier && state.proposed_tier_justification) {
      return state.proposed_tier;
    } else if (state.calculated_tier) {
      return state.calculated_tier;
    }
  };

  const saveAsNewTiering = async () => {
    setSaveBtnStatus(BUTTON_STATE.PROCESSING);
    try {
      const result = await mutations
        .saveAsNewTiering({ ...state, ...tiering, project, last_edited_by: user })
        .unwrap();
      if (result.data) {
        if (result.data.status === 400) {
          setSaveBtnStatus(BUTTON_STATE.PROCESS_FAILED);
          setSaveNewProjectModalVisible(true);
          if (result.data.exists === "pa") {
            setPaSaveSuccess(false);
          } else if (result.data.exists === "crm") {
            setCrmSaveSuccess(false);
          }
        }
      } else {
        mutations.setPayload({ project_id: result.id });
        setSaveBtnStatus(BUTTON_STATE.SAVED);
        setPaSaveSuccess(true);
        setCrmSaveSuccess(true);
      }
    } catch (err) {
      console.log(`Error occurred when saving Tiering as new: ${err}`);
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
      const result = await mutations.saveTiering({
        ...state,
        ...tiering,
        project,
        last_edited_by: user,
      });
      if (result.data.status) {
        if (result.data.status === 400) {
          setSaveBtnStatus(BUTTON_STATE.PROCESS_FAILED);
          setSaveNewProjectModalVisible(true);
          if (result.data.exists === "pa") {
            setPaSaveSuccess(false);
          } else if (result.data.exists === "crm") {
            setCrmSaveSuccess(false);
          }
        }
      } else {
        setSaveBtnStatus(BUTTON_STATE.SAVED);
        setPaSaveSuccess(true);
        setCrmSaveSuccess(true);
      }
    } catch (err) {
      console.log(`Error occurred when saving Tiering: ${err}`);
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
                ...getDefaultProjectOptions(),
                ...getDefaultProposalOptions(proposalDropdowns),
              });
              mutations.updateState(newState);
              setForceCreateNew(true);
              setSaveModalVisible(false);
              setSearchModalVisible(false);
              setIsActiveBtnStatus(BUTTON_STATE.STANDBY);
              setSaveBtnStatus(BUTTON_STATE.STANDBY);
            }}
            loadExistingProject={id => {
              mutations.setPayload({ project_id: id });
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
            associatedEtr={state.associated_etr}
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
          <ResultsSection />
          <Comment
            comments={state.comments}
            CommentOnChange={onFieldChange("comments")}
            commentType={"Project"}
          />
          <Overrides
            proposedTier={state.proposed_tier}
            proposedTierJustification={state.proposed_tier_justification}
            overrideTier={state.override_tier}
            finalTier={finalTierValue()}
            projectId={state.id}
            onFieldChange={onFieldChange}
          />
        </div>
      </div>
      <CreateNewProjectModal
        projectType={state.project_type}
        projectPaNumber={state.pa_number}
        projectCrmId={state.opportunity_id}
        paSaveSuccess={paSaveSuccess}
        crmSaveSuccess={crmSaveSuccess}
        visible={saveNewProjectModalVisible}
        buttonCancelAction={() => {
          setSaveNewProjectModalVisible(false);
          setPaSaveSuccess(true);
          setCrmSaveSuccess(true);
        }}
        initializeNewProject={(name, pa, type, crm) => {
          // Clear state, set new values, and apply defaults
          const newState = createState({
            proj_description: name,
            pa_number: pa,
            opportunity_id: crm,
            project_type: type,
            last_edited_by: user,
            ...getDefaultProjectOptions(),
            ...getDefaultProposalOptions(proposalDropdowns),
          });
          mutations.updateState(newState);
          setForceCreateNew(true);
          setSaveModalVisible(false);
          setSearchModalVisible(false);
          setIsActiveBtnStatus(BUTTON_STATE.STANDBY);
          setSaveBtnStatus(BUTTON_STATE.STANDBY);
        }}
        loadExistingProject={id => {
          mutations.setPayload({ project_id: id });
        }}
        switchToSearchAction={() => {
          setSaveNewProjectModalVisible(open => !open);
          setSearchModalVisible(open => !open);
        }}
      />
      <span>
        {!tiering?.calculated_tier ? (
          <b>*All highlighted fields are required to manually calculate tier score </b>
        ) : (
          <></>
        )}
      </span>
      <Button
        id="calculator_save_button"
        style={{ fontSize: "1.3em" }}
        disabled={isSaveDisabled()}
        onClick={onSaveClicked}
        status={saveBtnStatus}
      >
        Save All Fields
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
