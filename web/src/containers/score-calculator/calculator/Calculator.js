/* eslint-disable camelcase */
/* eslint-disable react/no-unused-state */
import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";

import { useAppSelector } from "appStore";
import { selectUser } from "authSlice";
import {
  useMarkProjectInactiveMutation,
  useSaveAsNewTieringMutation,
  useSaveTieringMutation,
} from "services/api";
import Button, { BUTTON_STATE } from "../../../components/Button";
import { extractCostRevenue, extractEventValue } from "./helpers/extract";
import ProjectInfo from "./ProjectInfo";
import CostField, { PROJECT_TYPE } from "./CostFields";
import Questionnaire from "./Questionnaire";
import Overrides from "./Overrides";
import ResultsSection from "./ResultsSection";
import UserIdentification from "./UserIdentification";
import SelectSaveActionModal from "./SelectSaveActionModal";
import Comment from "./Comment";
import * as API from "./api";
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
  const { state, tiering, oldName, updateState } = useCalculator(project_id);
  const { projectDropdowns, proposalDropdowns } = useDropdowns();
  const user = useAppSelector(selectUser);
  const [markInactive] = useMarkProjectInactiveMutation();
  const [saveAsNewTiering] = useSaveAsNewTieringMutation();
  const [saveTiering] = useSaveTieringMutation();
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [newProjectModalVisible, setNewProjectModalVisible] = useState(false);
  const [saveBtnStatus, setSaveBtnStatus] = useState(BUTTON_STATE.STANDBY);
  const [isActiveBtnStatus, setIsActiveBtnStatus] = useState(BUTTON_STATE.STANDBY);
  const [forceCreateNew, setForceCreateNew] = useState(false);

  useEffect(() => {
    if (!project_id) {
      setSearchModalVisible(true);
    } else {
      setForceCreateNew(false);
    }
  }, [project_id, user, updateState]);

  /**
   * Update a state property with the emitted value from an element change event.
   * @param key Calculator state key.
   * @param isInput Whether the triggering element is any HTML input element.
   * @param calledDirect
   */
  const onFieldChange = (key, isInput = false, calledDirect = false) => event => {
    const newValue = extractEventValue(event, key, isInput, calledDirect);
    updateState(key, newValue);
  };

  const updateURL = projectID => {
    // eslint-disable-next-line no-restricted-globals
    history.pushState(
      { project_id: projectID },
      "Tiering",
      `/score-calculator/${projectID}`
    );
  };

  const isSaveDisabled = s => {
    const { pa_number, project_type } = s;

    if (!(s.id || forceCreateNew)) {
      console.log(`Disabling Save neither project!`);
      return true;
    }

    let result = validateRequiredProperties(s);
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

    const costRevenue = extractCostRevenue(s);
    result = validateCostRevenue({ ...costRevenue, project_type: s.project_type });
    if (!result.valid) {
      console.log(`Disabling Save: ${result.message}`);
      return true;
    }

    result = validateOverride(s);
    if (!result.valid) {
      console.log(`Disabling Save: ${result.message}`);
      return true;
    }
    return false;
  };

  const saveToDatabase = async (forceNewProject = false) => {
    setSaveBtnStatus(BUTTON_STATE.PROCESSING);
    if (forceNewProject) {
      console.info("Creating a new project.");
      await saveAsNewTiering({
        ...state,
        last_edited_by: user,
        project: state.project_id,
      })
        .unwrap()
        .then(resp => {
          updateURL(resp.id);
          return resp.id;
        })
        .finally(() => {
          setSaveModalVisible(false);
        });
    } else {
      console.info("Saving tiering project.");
      await saveTiering({ ...state, last_edited_by: user, project: state.project_id })
        .unwrap()
        .then(resp => {
          setForceCreateNew(false);
          if (resp.id !== project_id) {
            updateURL(resp.id);
          }
        });
      await sleep(1500);
      setSaveBtnStatus(BUTTON_STATE.STANDBY);
    }
  };

  const onSaveClicked = () => {
    if (oldName !== state.proj_description) {
      setSaveModalVisible(true);
    } else {
      saveToDatabase(forceCreateNew);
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
              const newState = createState({
                proj_description: name,
                pa_number: pa,
                opportunity_id: crm,
                project_type: type,
                ...getDefaultProjectOptions(projectDropdowns),
                ...getDefaultProposalOptions(proposalDropdowns),
              });
              updateState(newState);
              setForceCreateNew(true);
              setSaveModalVisible(false);
              setSearchModalVisible(false);
              setIsActiveBtnStatus(BUTTON_STATE.STANDBY);
              setSaveBtnStatus(BUTTON_STATE.STANDBY);
            }}
            loadProjectByNameAndPAOrCrm={(name, pa, crm) => {
              if (state.project_type === PROJECT_TYPE.PROPOSAL) {
                API.loadProjectDataByCrm(crm).then(resp => {
                  updateState(resp);
                  // Update project_id in URL bar if it has changed
                  if (project_id !== resp.project_id) {
                    updateURL(resp.project_id);
                  }

                  return resp;
                });
              } else {
                API.loadProjectDataByNameAndPA(name, pa).then(resp => {
                  updateState(resp);
                  // Update project_id in URL bar if it has changed
                  if (project_id !== resp.project_id) {
                    updateURL(resp.project_id);
                  }
                  return resp;
                });
              }
            }}
            projectLastEditedTime={state.last_edited_at}
            projectNameOnChange={newName => updateState("proj_description", newName)}
            projectOnChange={opt => {
              setForceCreateNew(false);
              if (opt !== null) {
                API.loadProjectData(opt)
                  .then(resp => {
                    updateState(resp);
                    // Update project_id in URL bar if it has changed
                    if (project_id !== resp.project_id) {
                      updateURL(resp.project_id);
                    }
                    return resp;
                  })
                  .then(resp => {
                    if (
                      resp.constructor === Object &&
                      Object.entries(resp).length === 0
                    ) {
                      const costRevenueFields = extractCostRevenue(state);
                      // New project
                      updateState({
                        ...costRevenueFields,
                        ...getDefaultProposalOptions(proposalDropdowns),
                        ...getDefaultProjectOptions(projectDropdowns),
                        // Set project description back to it's new value
                        proj_description: opt.value,
                        // (API will return null for this on new project)
                        // Clear any other stale values
                        proposed_tier: null,
                        proposed_tier_justification: null,
                        override_tier: null,
                      });
                    }
                    return resp;
                  });
              } else {
                updateState(createState());
                // eslint-disable-next-line no-restricted-globals
                history.pushState({ project_id: "" }, "Tiering", `/score-calculator/`);
              }
            }}
            isActive={state.is_active}
            activityButtonLocked={state.is_active_locked}
            setActive={value => updateState({ is_active: value })}
            setActivityButtonLocked={value => {
              updateState({ is_active_locked: value });
            }}
            toggleIsActive={() => {
              // If transitioning from active --> inactive, also trigger a save.
              setIsActiveBtnStatus(BUTTON_STATE.PROCESSING);
              if (state.is_active) {
                markInactive({ project: state.id, user })
                  .unwrap()
                  .then(() => {
                    toast.success(
                      `${state.proj_description} (${state.pa_number}) has been marked Inactive`
                    );
                  })
                  .finally(() => setIsActiveBtnStatus(BUTTON_STATE.STANDBY));
              } else {
                // Just flip state, no save
                updateState("is_active", !state.is_active);
                setIsActiveBtnStatus(BUTTON_STATE.STANDBY);
              }
            }}
            toggleState={isActiveBtnStatus}
            paNumber={state.pa_number}
            paNumberOnChange={onFieldChange("pa_number", true)}
            opCrmID={state.opportunity_id}
            opCrmIDOnChange={onFieldChange("opportunity_id", true)}
            sector={state.sector}
            sectorOnChange={onFieldChange("sector")}
            segment={state.segment}
            segmentOnChange={onFieldChange("segment")}
            projectType={state.project_type}
            onChangeProjectType={onFieldChange("project_type")}
            division={state.division}
            divisionOnChange={opt => updateState({ division: opt.value })}
            majorProgram={state.mp}
            majorProgramOnChange={e => updateState({ mp: e.target.value })}
            businessUnit={state.business_unit}
            businessUnitOnChange={e => {
              updateState({ business_unit: e.target.value });
            }}
            internationalDomesticCommercialOnChange={() => {}}
            contractTypeOnChange={onFieldChange("proposal_contract_type", true, true)}
            projectProposalValueOnChange={onFieldChange(
              "annual_revenue_in_millions",
              true,
              true
            )}
            soleSourceOnChange={onFieldChange("sole_source", true, true)}
            l3HarrisRoleOnChange={onFieldChange("l3harris_role", true, true)}
            sectorAutoOnChange={onFieldChange("sector", true, true)}
            searchProjectsModalVisible={searchModalVisible}
            setSearchProjectsModalVisible={setSearchModalVisible}
            newProjectModalVisible={newProjectModalVisible}
            setNewProjectModalVisible={setNewProjectModalVisible}
            toggleVisibleModals={() => {
              setNewProjectModalVisible(open => !open);
              setSearchModalVisible(open => !open);
            }}
          />
          <CostField
            project={state.id}
            projectType={state.project_type}
            iradCost={state.irad_current_fy_cost}
            iradCostOnChange={onFieldChange("irad_current_fy_cost", true)}
            programRevenue={state.annual_revenue_in_millions}
            programRevenueOnChange={onFieldChange("annual_revenue_in_millions", true)}
            programOI={state.annual_oi_annual_gross_margin_in_millions}
            programOIOnChange={onFieldChange(
              "annual_oi_annual_gross_margin_in_millions",
              true
            )}
            forceCreateNew={forceCreateNew}
          />

          <UserIdentification
            user={user}
            userOnChange={event => {
              updateState({ last_edited_by: event.target.value });
            }}
            project={state.id}
            lastEditor={state.last_edited_by}
            lastEditedAt={state.last_edited_at}
          />
        </div>
        <div className="column" style={{ flexGrow: 10 }}>
          <Questionnaire
            project_type={state.project_type}
            // Project Name - For purposes of validating dropdowns
            project={state.id}
            projectName={state.proj_description}
            // Sector - For purposes of validating strategic importance field
            sector={state.sector}
            // Contract Type
            proposalContractType={state.proposal_contract_type}
            proposalContractTypeOnChange={onFieldChange("proposal_contract_type")}
            proposalContractTypes={proposalDropdowns.proposal_contract_types}
            // Strategic Importance
            strategicImportance={state.strategic_importance}
            strategicImportanceOnChange={onFieldChange("strategic_importance")}
            strategicImportances={proposalDropdowns.strategic_importances}
            // Program Type
            programType={state.program_type}
            programTypeOnChange={onFieldChange("program_type")}
            programTypes={proposalDropdowns.program_types}
            // Solution Type
            solutionType={state.solution_type}
            solutionTypeOnChange={onFieldChange("solution_type")}
            solutionTypes={proposalDropdowns.solution_types}
            // Sole Source
            soleSource={state.sole_source}
            soleSourceOnChange={onFieldChange("sole_source")}
            soleSources={proposalDropdowns.sole_sources}
            // L3Harris Role
            l3HarrisRole={state.l3harris_role}
            l3HarrisRoleOnChange={onFieldChange("l3harris_role")}
            l3HarrisRoles={proposalDropdowns.l3harris_roles}
            // Strategic Beachhead
            strategicBeachhead={state.strategic_beachhead}
            strategicBeachheads={proposalDropdowns.strategic_beachheads}
            strategicBeachheadOnChange={onFieldChange("strategic_beachhead")}
            // OpportunityType
            opportunityType={state.opportunity_type}
            opportunityTypes={proposalDropdowns.opportunity_types}
            opportunityTypeOnChange={onFieldChange("opportunity_type")}
            // Contract Type
            contractType={state.contract_type}
            contractTypes={projectDropdowns.contract_types}
            contractTypeOnChange={onFieldChange("contract_type")}
            // Customer
            customer={state.customer}
            customers={projectDropdowns.customers}
            customerOnChange={onFieldChange("customer")}
            // Dependency
            dependency={state.dependency}
            dependencies={projectDropdowns.dependencies}
            dependencyOnChange={onFieldChange("dependency")}
            // MR
            mr={state.mr}
            mrs={projectDropdowns.mrs}
            mrOnChange={onFieldChange("mr")}
            // Schedule
            schedule={state.schedule}
            schedules={projectDropdowns.schedules}
            scheduleOnChange={onFieldChange("schedule")}
            // Strategic
            strategic={state.strategic}
            strategics={projectDropdowns.strategics}
            strategicOnChange={onFieldChange("strategic")}
            // Sub K/SC
            sub_k_sc={state.sub_k_sc}
            sub_k_scs={projectDropdowns.subkscs}
            sub_k_scOnChange={onFieldChange("sub_k_sc")}
            // Technical
            technical={state.technical}
            technicals={projectDropdowns.technicals}
            technicalOnChange={onFieldChange("technical")}
            forceCreateNew={forceCreateNew}
          />
          <ResultsSection
            project_type={state.project_type}
            impact={tiering?.impact}
            risk={tiering?.risk}
            tier={tiering?.tier}
            finalTier={tiering?.final_tier}
          />
          <Comment
            comments={state.comments}
            CommentOnChange={event => {
              updateState({ comments: event ? event.target.value : "" });
            }}
          />
          <Overrides
            proposedTier={state.proposed_tier}
            proposedTierOnChange={onFieldChange("proposed_tier")}
            proposedTierJustification={state.proposed_tier_justification}
            proposedTierJustificationOnChange={opt =>
              updateState("proposed_tier_justification", opt?.value || null)
            }
            overrideTier={state.override_tier}
            overrideTierOnChange={onFieldChange("override_tier")}
          />
        </div>
      </div>
      <Button
        style={{ fontSize: "1.3em" }}
        disabled={isSaveDisabled(state)}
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
