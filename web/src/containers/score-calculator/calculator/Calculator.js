/* eslint-disable camelcase */
/* eslint-disable react/no-unused-state */
import React, { Component } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";

import Button, { BUTTON_STATE } from "../../../components/Button";
import ProjectInfo from "./ProjectInfo";
import CostField, { PROJECT_TYPE } from "./CostFields";
import Questionnaire from "./Questionnaire";
import Overrides from "./Overrides";
import ResultsSection from "./ResultsSection";
import UserIdentification from "./UserIdentification";
import SelectSaveActionModal from "./SelectSaveActionModal";
import Comment from "./Comment";

import * as API from "./api";

class Calculator extends Component {
  constructor(props) {
    super(props);

    this.state = {
      comments: "",
      proj_description: null,
      oldName: null,
      projectNameEdited: false,
      saveModalVisible: false,
      sector: "Electronic Warfare",
      segment: "SAS",
      project_type: PROJECT_TYPE.PROGRAM,
      irad_current_fy_cost: null,
      annual_revenue_in_millions: null,
      annual_oi_annual_gross_margin_in_millions: null,
      opportunity_id: null,
      pa_number: null,
      contracts_manager: "Not Specified",
      contracts_manager_email: null,
      finance_manager: "Not Specified",
      finance_manager_email: null,
      program_manager: "Not Specified",
      program_manager_email: null,
      contract_value: null,
      start_date: null,
      end_date: null,
      division: "Mission Solutions",
      mp: null,
      business_unit: null,
      contract_type: null,
      customer: null,
      dependency: null,
      mr: null,
      schedule: null,
      strategic: null,
      sub_k_sc: null,
      technical: null,
      proposal_contract_type: null,
      strategic_importance: null,
      program_type: null,
      solution_type: null,
      teaming_content: null,
      international_domestic_commercial: null,
      sole_source: null,
      l3harris_role: null,
      direct_sales: null,
      irad_proposal: null,
      capital_proposal: null,
      proposed_tier: null,
      proposed_tier_justification: null,
      override_tier: null,
      impact: null,
      risk: null,
      calculated_tier: null,
      final_tier: null,
      last_edited_by: null,
      last_edited_at: null,
      is_active: false,
      is_active_locked: false,
      buttonSave: BUTTON_STATE.STANDBY,
      buttonIsActive: BUTTON_STATE.STANDBY,
      forceCreateNew: false,
      newProjectModalVisible: false,
      searchProjectsModalVisible: false,
      user: null,
    };
  }

  componentDidMount = () => {
    const { project_id } = this.props;

    API.loadDropdownOptions().then(resp =>
      this.setState({
        ...resp,
        contract_type: resp.contract_types.slice(-1)[0],
        customer: resp.customers.slice(-1)[0],
        dependency: resp.dependencies.slice(-1)[0],
        mr: resp.mrs.slice(-1)[0],
        schedule: resp.schedules.slice(-1)[0],
        strategic: resp.strategics.slice(-1)[0],
        sub_k_sc: resp.subkscs.slice(-1)[0],
        technical: resp.technicals.slice(-1)[0],
      })
    );
    API.loadProposalDropdownOptions().then(resp =>
      this.setState({
        ...resp,
        proposal_contract_type: resp.proposal_contract_types.slice(-1)[0],
        strategic_importance: resp.strategic_importances.slice(-1)[0],
        program_type: resp.program_types.slice(-1)[0],
        solution_type: resp.solution_types.slice(-1)[0],
        teaming_content: resp.teaming_contents.slice(-1)[0],
        international_domestic_commercial: resp.international_domestic_commercials.slice(
          -1
        )[0],
        sole_source: resp.sole_sources.slice(-1)[0],
        l3harris_role: resp.l3harris_roles.slice(-1)[0],
      })
    );
    if (project_id) {
      console.log(` --- Load Project ${project_id} ---`);
      API.loadProjectData(project_id)
        .then(resp => {
          this.setState({
            ...resp,
            project: resp.id,
            last_edited_by: resp.last_edited_by,
            oldName: resp.proj_description,
            project_name_edited: false,
            last_editor: resp.last_edited_by,
            forceCreateNew: false,
          });
          return resp;
        })
        .then(() => {
          console.log("Loaded Project!");
          console.log(this.state);
        });
    } else {
      this.setState({
        searchProjectsModalVisible: true,
      });
    }

    API.getMode().then(resp => {
      if (!resp.sign_in)
        this.setState({ user: "Developer", last_edited_by: "Developer" });
      else {
        API.getUser().then(resp => {
          this.setState({ user: resp.username, last_edited_by: resp.username });
        });
      }
    });
  };

  handleRecalculate = (
    event,
    stateVar,
    isInput = false,
    called_direct = false
  ) => {
    const eventValue =
      event != null
        ? !called_direct
          ? isInput
            ? stateVar === "pa_number"
              ? event.target.value.toUpperCase()
              : event.target.value
            : event.value
          : event
        : null;
    this.setState({ [stateVar]: eventValue });
    let requiredKeys = ["annual_revenue_in_millions", "project_type"];
    if (this.state.project_type === "Pgm") {
      requiredKeys.push("annual_oi_annual_gross_margin_in_millions");
    }
    if (this.state.project_type == "IRAD") {
      requiredKeys = ["irad_current_fy_cost"];
    }
    const requiredState = Object.keys(this.state)
      .filter(key => requiredKeys.indexOf(key) > -1)
      .reduce((a, x) => {
        const value = this.state[x] && eventValue ? true : false;
        return a && value;
      }, true);
    if (requiredState) {
      API.calculateTiering({
        ...this.state,
        [stateVar]: eventValue,
      }).then(resp => {
        if (resp) this.setState({ ...resp, calculated_tier: resp.tier });
      });
    }
  };

  sleep = ms => {
    return new Promise(resolve => setTimeout(resolve, ms));
  };

  isSaveDisabled = state => {
    const {
      project,
      forceCreateNew,
      pa_number,
      user,
      project_type,
      annual_oi_annual_gross_margin_in_millions,
      annual_revenue_in_millions,
      irad_current_fy_cost,
      proposed_tier,
      proposed_tier_justification,
    } = this.state;

    if (!(project || forceCreateNew)) {
      console.log(`Disabling Save neither project nor forceCreateNew set!`);
      return true;
    }

    if (
      project_type === PROJECT_TYPE.IRAD ||
      project_type === PROJECT_TYPE.PROGRAM
    ) {
      for (const el of [
        "proj_description",
        "sector",
        "segment",
        "project_type",
        "division",
        "contract_type",
        "customer",
        "dependency",
        "mr",
        "schedule",
        "strategic",
        "sub_k_sc",
        "technical",
        "last_edited_by",
      ]) {
        if (!state[el]) {
          console.log(
            `Disabling Save because non-nullable field [${el}] is null/falsey!`
          );
          return true;
        }
      }
    } else {
      for (const el of [
        "opportunity_id",
        "sector",
        "segment",
        "project_type",
        "division",
        "proposal_contract_type",
        "strategic_importance",
        "program_type",
        "solution_type",
        "teaming_content",
        "international_domestic_commercial",
        "sole_source",
        "l3harris_role",
        "last_edited_by",
        "annual_revenue_in_millions",
      ]) {
        if (!state[el]) {
          console.log(
            `Disabling Save because non-nullable field [${el}] is null/falsey!`
          );
          return true;
        }
      }

      // Numeric, minumim 0
      for (const el of ["direct_sales", "irad_proposal", "capital_proposal"]) {
        console.log(state[el]);
        if (state[el] === "" || state[el] === null || state[el] === undefined || isNaN(state[el])) {
          console.log(`Disabling Save because field [${el}] is not a number!`);
          return true;
        } else if (state[el] < 0) {
          console.log(`Disabling Save because field [${el}] is below 0!`);
          return true;
        }
      }
    }

    if (!user) {
      console.log(`Disabling Save no one is logged in!`);
      return true;
    }

    if (!pa_number && project_type !== PROJECT_TYPE.PROPOSAL) {
      console.log(`Disabling Save because PA (required) is blank!`);
      return true;
    }

    if (
      project_type === PROJECT_TYPE.IRAD &&
      Number.isNaN(parseFloat(irad_current_fy_cost))
    ) {
      console.log(
        `Disabling Save because IRAD Cost (${irad_current_fy_cost}) invalid!`
      );

      return true;
    }
    if (
      project_type === PROJECT_TYPE.PROGRAM &&
      (Number.isNaN(parseFloat(annual_oi_annual_gross_margin_in_millions)) ||
        Number.isNaN(parseFloat(annual_revenue_in_millions)))
    ) {
      console.log(`Disabling Save because Program Cost/Revenue invalid!
      - annual_oi_annual_gross_margin_in_millions: ${annual_oi_annual_gross_margin_in_millions}
      - annual_revenue_in_millions: ${annual_revenue_in_millions}`);
      return true;
    }

    if (proposed_tier && !proposed_tier_justification) {
      console.log(
        `Disabling Save because Tier Proposed by no justification given!`
      );
      return true;
    }

    console.log(`Save Button valid!`);
    return false;
  };

  saveToDatabase = async (forceNewProject = false) => {
    this.setState({
      buttonSave: BUTTON_STATE.PROCESSING,
    });
    const { state } = this;
    const { user } = this.state;
    const { project_id } = this.props;
    if (forceNewProject) {
      API.saveAsNewTiering({ ...state, last_edited_by: user })
        .then(resp => {
          console.log("!!! Save response: ");
          console.log(resp);
          this.setState({ project: resp.id });
          // eslint-disable-next-line no-restricted-globals
          history.pushState(
            { project_id: resp.id },
            "Tiering",
            `/score-calculator/${resp.id}`
          );

          return resp.id;
        })
        .then(async new_id => {
          await this.sleep(1000);
          this.setState({
            buttonSave: BUTTON_STATE.SAVED,
          });

          // Reload to render new values
          await API.loadProjectData(new_id).then(resp => {
            this.setState({
              ...resp,
              project: resp.project_id,
              last_editor: resp.last_edited_by,
              last_edited_by: resp.last_edited_by,
            });

            // Update project_id in URL bar if it has changed
            if (resp.project_id && project_id !== resp.project_id) {
              // eslint-disable-next-line no-restricted-globals
              history.pushState(
                { project_id: resp.project_id },
                "Tiering",
                `/score-calculator/${resp.project_id}`
              );
            }

            return resp;
          });

          await this.sleep(1500);
          this.setState({
            buttonSave: BUTTON_STATE.STANDBY,
          });
        });
    } else {
      await API.saveTiering({ ...state, last_edited_by: user }).then(
        async resp => {
          this.setState({ project: resp.id, forceCreateNew: false });

          await this.sleep(1000);
          this.setState({
            buttonSave: BUTTON_STATE.SAVED,
          });

          // Reload to render new values
          API.loadProjectData(resp.id).then(resp => {
            this.setState({
              ...resp,
              project: resp.id,
              last_editor: resp.last_edited_by,
              last_edited_by: resp.last_edited_by,
              forceCreateNew: false,
            });

            // Update project_id in URL bar if it has changed
            if (project_id !== resp.project_id) {
              // eslint-disable-next-line no-restricted-globals
              history.pushState(
                { project_id: resp.project_id },
                "Tiering",
                `/score-calculator/${resp.project_id}`
              );
            }

            return resp;
          });
        }
      );

      await this.sleep(1500);
      this.setState({
        buttonSave: BUTTON_STATE.STANDBY,
      });
    }
  };

  onSaveClicked = () => {
    const { projectNameEdited } = this.state;

    if (projectNameEdited) {
      this.setState({ saveModalVisible: true });
    } else {
      this.saveToDatabase().then(() => {
        const { proj_description } = this.state;
        this.setState({ oldName: proj_description });
      });
    }
  };

  /* This function will remove white spaces from Proposal Dropdown Options,
  if any, and set 9 as the default value for each option, if they're null. */
  proposalDropdownHelper = vars => {
    if (vars.proposal_contract_types !== undefined) {
      const index = vars.proposal_contract_types.indexOf("");
      if (index > -1) {
        vars.proposal_contract_types.splice(index, 1);
      }
      if (vars.proposal_contract_type === null) {
        vars.proposal_contract_type = vars.proposal_contract_types.slice(-1)[0];
      }
    }
    if (vars.strategic_importances !== undefined) {
      const index = vars.strategic_importances.indexOf("");
      if (index > -1) {
        vars.strategic_importances.splice(index, 1);
      }
      if (vars.strategic_importance === null) {
        vars.strategic_importance = vars.strategic_importances.slice(-1)[0];
      }
    }
    if (vars.program_types !== undefined) {
      const index = vars.program_types.indexOf("");
      if (index > -1) {
        vars.program_types.splice(index, 1);
      }
      if (vars.program_type === null) {
        vars.program_type = vars.program_types.slice(-1)[0];
      }
    }
    if (vars.solution_types !== undefined) {
      const index = vars.solution_types.indexOf("");
      if (index > -1) {
        vars.solution_types.splice(index, 1);
      }
      if (vars.solution_type === null) {
        vars.solution_type = vars.solution_types.slice(-1)[0];
      }
    }
    if (vars.teaming_contents !== undefined) {
      const index = vars.teaming_contents.indexOf("");
      if (index > -1) {
        vars.teaming_contents.splice(index, 1);
      }
      if (vars.teaming_content === null) {
        vars.teaming_content = vars.teaming_contents.slice(-1)[0];
      }
    }
    if (vars.international_domestic_commercials !== undefined) {
      const index = vars.international_domestic_commercials.indexOf("");
      if (index > -1) {
        vars.international_domestic_commercials.splice(index, 1);
      }
      if (vars.international_domestic_commercial === null) {
        vars.international_domestic_commercial = vars.international_domestic_commercials.slice(
          -1
        )[0];
      }
    }
    if (vars.sole_sources !== undefined) {
      const index = vars.sole_sources.indexOf("");
      if (index > -1) {
        vars.sole_sources.splice(index, 1);
      }
      if (vars.sole_source === null) {
        vars.sole_source = vars.sole_sources.slice(-1)[0];
      }
    }
    if (vars.l3harris_roles !== undefined) {
      const index = vars.l3harris_roles.indexOf("");
      if (index > -1) {
        vars.l3harris_roles.splice(index, 1);
      }
      if (vars.l3harris_role === null) {
        vars.l3harris_role = vars.l3harris_roles.slice(-1)[0];
      }
    }
  };

  render() {
    const {
      project,
      projects,
      proj_description,
      saveModalVisible,
      oldName,
      pa_number,
      sector,
      segment,
      project_type,
      contract_type,
      contract_types,
      opportunity_id,
      division,
      mp,
      business_unit,
      contracts_manager,
      contracts_manager_email,
      finance_manager,
      finance_manager_email,
      program_manager,
      program_manager_email,
      start_date,
      end_date,
      contract_value,
      customer,
      customers,
      dependency,
      dependencies,
      mr,
      mrs,
      schedule,
      schedules,
      strategic,
      strategics,
      sub_k_sc,
      subkscs,
      technical,
      technicals,
      proposal_contract_type,
      proposal_contract_types,
      strategic_importance,
      strategic_importances,
      program_type,
      program_types,
      solution_type,
      solution_types,
      teaming_content,
      teaming_contents,
      international_domestic_commercial,
      international_domestic_commercials,
      sole_source,
      sole_sources,
      l3harris_role,
      l3harris_roles,
      direct_sales,
      irad_proposal,
      capital_proposal,
      irad_current_fy_cost,
      annual_revenue_in_millions,
      annual_oi_annual_gross_margin_in_millions,
      proposed_tier,
      proposed_tier_justification,
      override_tier,
      impact,
      risk,
      calculated_tier,
      final_tier,
      user,
      last_editor,
      last_edited_at,
      is_active,
      is_active_locked,
      buttonSave,
      buttonIsActive,
      searchProjectsModalVisible,
      forceCreateNew,
      newProjectModalVisible,
      comments,
    } = this.state;

    const { project_id } = this.props;

    this.proposalDropdownHelper(this.state);

    return (
      <>
        <div className="columns is-desktop">
          <div className="column">
            <ProjectInfo
              project={project}
              projects={projects}
              projectName={proj_description}
              forceCreateNew={forceCreateNew}
              initializeNewProject={(name, pa, type, crm) => {
                this.setState({
                  proj_description: name,
                  pa_number: pa,
                  forceCreateNew: true,
                  is_active: true,
                  is_active_locked: false,
                  // Set all dropdowns to highest value
                  contract_type: contract_types.slice(-1)[0],
                  customer: customers.slice(-1)[0],
                  dependency: dependencies.slice(-1)[0],
                  mr: mrs.slice(-1)[0],
                  schedule: schedules.slice(-1)[0],
                  strategic: strategics.slice(-1)[0],
                  sub_k_sc: subkscs.slice(-1)[0],
                  technical: technicals.slice(-1)[0],
                  proposal_contract_type: proposal_contract_types.slice(-1)[0],
                  strategic_importance: strategic_importances.slice(-1)[0],
                  program_type: program_types.slice(-1)[0],
                  solution_type: solution_types.slice(-1)[0],
                  teaming_content: teaming_contents.slice(-1)[0],
                  international_domestic_commercial: international_domestic_commercials.slice(
                    -1
                  )[0],
                  sole_source: sole_sources.slice(-1)[0],
                  l3harris_role: l3harris_roles.slice(-1)[0],
                  // Set results & other fields no null/defaults
                  segment: "SAS",
                  sector: "Electronic Warfare",
                  division: "Mission Solutions",
                  // Manager Fields
                  contracts_manager: "Not Specified",
                  contracts_manager_email: null,
                  finance_manager: "Not Specified",
                  finance_manager_email: null,
                  program_manager: "Not Specified",
                  program_manager_email: null,
                  // Start and End Date fields
                  start_date: null,
                  end_date: null,
                  // Contract Value field
                  contract_value: null,
                  project_type: type,
                  proposed_tier: null,
                  proposed_tier_justification: null,
                  override_tier: null,
                  impact: null,
                  risk: null,
                  calculated_tier: null,
                  final_tier: null,
                  last_edited_at: null,
                  irad_current_fy_cost: null,
                  direct_sales: null,
                  irad_proposal: null,
                  capital_proposal: null,
                  annual_revenue_in_millions: null,
                  annual_oi_annual_gross_margin_in_millions: null,
                  opportunity_id: crm,
                  mp: null,
                  business_unit: null,
                  // Set other page controls to defaults
                  oldName: null,
                  projectNameEdited: false,
                  saveModalVisible: false,
                  searchProjectsModalVisible: false,
                  buttonSave: BUTTON_STATE.STANDBY,
                  buttonIsActive: BUTTON_STATE.STANDBY,
                  comments: "",
                });
              }}
              loadProjectByNameAndPAOrCrm={(name, pa, crm) => {
                {
                  project_type === PROJECT_TYPE.PROPOSAL
                    ? API.loadProjectDataByCrm(crm).then(resp => {
                        this.setState({
                          ...resp,
                          project: resp.id,
                          last_editor: resp.last_edited_by,
                          last_edited_by: resp.last_edited_by,
                          forceCreateNew: false,
                        });

                        // Update project_id in URL bar if it has changed
                        if (project_id !== resp.project_id) {
                          // eslint-disable-next-line no-restricted-globals
                          history.pushState(
                            { project_id: resp.project_id },
                            "Tiering",
                            `/score-calculator/${resp.project_id}`
                          );
                        }

                        return resp;
                      })
                    : API.loadProjectDataByNameAndPA(name, pa).then(resp => {
                        this.setState({
                          ...resp,
                          project: resp.id,
                          last_editor: resp.last_edited_by,
                          last_edited_by: resp.last_edited_by,
                          forceCreateNew: false,
                        });

                        // Update project_id in URL bar if it has changed
                        if (project_id !== resp.project_id) {
                          // eslint-disable-next-line no-restricted-globals
                          history.pushState(
                            { project_id: resp.project_id },
                            "Tiering",
                            `/score-calculator/${resp.project_id}`
                          );
                        }

                        return resp;
                      });
                }
              }}
              projectLastEditedTime={last_edited_at}
              projectNameOnChange={newName => {
                if (
                  proj_description &&
                  newName &&
                  oldName &&
                  newName !== oldName
                ) {
                  this.setState({
                    projectNameEdited: true,
                    proj_description: newName,
                  });
                } else {
                  this.setState({
                    proj_description: newName,
                    projectNameEdited: false,
                  });
                }
              }}
              projectOnChange={opt => {
                if (opt !== null) {
                  this.setState({ project: opt });
                  API.loadProjectData(opt)
                    .then(resp => {
                      this.setState({
                        proj_description: null,
                        project_name_edited: false,
                        sector: "Electronic Warfare",
                        segment: "SAS",
                        project_type: PROJECT_TYPE.PROGRAM,
                        irad_current_fy_cost: null,
                        annual_revenue_in_millions: null,
                        annual_oi_annual_gross_margin_in_millions: null,
                        opportunity_id: null,
                        pa_number: null,
                        division: "Mission Solutions",
                        mp: null,
                        business_unit: null,
                        contracts_manager: "Not Specified",
                        contracts_manager_email: null,
                        finance_manager: "Not Specified",
                        finance_manager_email: null,
                        program_manager: "Not Specified",
                        program_manager_email: null,
                        contract_value: null,
                        start_date: null,
                        end_date: null,
                        proposed_tier: null,
                        proposed_tier_justification: null,
                        override_tier: null,
                        impact: null,
                        risk: null,
                        calculated_tier: null,
                        final_tier: null,
                        ...resp,
                        oldName: resp.proj_description,
                        project: resp.id,
                        last_editor: resp.last_edited_by,
                        last_edited_by: resp.last_edited_by,
                        forceCreateNew: false,
                      });

                      // Update project_id in URL bar if it has changed
                      if (project_id !== resp.project_id) {
                        // eslint-disable-next-line no-restricted-globals
                        history.pushState(
                          { project_id: resp.project_id },
                          "Tiering",
                          `/score-calculator/${resp.id}` // The URL will have the original version ID
                        );
                      }

                      return resp;
                    })
                    .then(resp => {
                      if (
                        resp.constructor === Object &&
                        Object.entries(resp).length === 0
                      ) {
                        // New project
                        API.loadDropdownOptions().then(resp =>
                          this.setState({
                            ...resp,
                            // Set all dropdowns to highest value
                            contract_type: resp.contract_types.slice(-1)[0],
                            customer: resp.customers.slice(-1)[0],
                            dependency: resp.dependencies.slice(-1)[0],
                            mr: resp.mrs.slice(-1)[0],
                            schedule: resp.schedules.slice(-1)[0],
                            strategic: resp.strategics.slice(-1)[0],
                            sub_k_sc: resp.subkscs.slice(-1)[0],
                            technical: resp.technicals.slice(-1)[0],
                            // Set project description back to it's new value
                            // (API will return null for this on new project)
                            proj_description: opt.value,
                            // Clear any other stale values
                            proposed_tier: null,
                            proposed_tier_justification: null,
                            override_tier: null,
                          })
                        );
                        API.loadProposalDropdownOptions().then(resp =>
                          this.setState({
                            ...resp,
                            proposal_contract_type: resp.proposal_contract_types.slice(
                              -1
                            )[0],
                            strategic_importance: resp.strategic_importances.slice(
                              -1
                            )[0],
                            program_type: resp.program_types.slice(-1)[0],
                            solution_type: resp.solution_types.slice(-1)[0],
                            teaming_content: resp.teaming_contents.slice(-1)[0],
                            international_domestic_commercial: resp.international_domestic_commercials.slice(
                              -1
                            )[0],
                            sole_source: resp.sole_sources.slice(-1)[0],
                            l3harris_role: resp.l3harris_roles.slice(-1)[0],
                          })
                        );
                      }
                      return resp;
                    })
                    .then(() => {
                      const {
                        irad_current_fy_cost,
                        annual_revenue_in_millions,
                        annual_oi_annual_gross_margin_in_millions,
                        direct_sales,
                        irad_proposal,
                        capital_proposal,
                      } = this.state;

                      this.setState({
                        irad_current_fy_cost: parseFloat(
                          irad_current_fy_cost
                        ).toFixed(2),
                        annual_revenue_in_millions: parseFloat(
                          annual_revenue_in_millions
                        ).toFixed(2),
                        annual_oi_annual_gross_margin_in_millions: parseFloat(
                          annual_oi_annual_gross_margin_in_millions
                        ).toFixed(2),
                        direct_sales: parseFloat(direct_sales).toFixed(2),
                        irad_proposal: parseFloat(irad_proposal).toFixed(2),
                        capital_proposal: parseFloat(capital_proposal).toFixed(
                          2
                        ),
                      });
                    });
                } else {
                  this.setState({ project: null });
                  this.setState({
                    proj_description: null,
                    sector: "Electronic Warfare",
                    segment: "SAS",
                    project_type: PROJECT_TYPE.PROGRAM,
                    irad_current_fy_cost: null,
                    annual_revenue_in_millions: null,
                    annual_oi_annual_gross_margin_in_millions: null,
                    opportunity_id: null,
                    pa_number: null,
                    division: "Mission Solutions",
                    mp: null,
                    business_unit: null,
                    contracts_manager: "Not Specified",
                    contracts_manager_email: null,
                    finance_manager: "Not Specified",
                    finance_manager_email: null,
                    program_manager: "Not Specified",
                    program_manager_email: null,
                    contract_value: null,
                    start_date: null,
                    end_date: null,
                    proposed_tier: null,
                    proposed_tier_justification: null,
                    override_tier: null,
                    impact: null,
                    risk: null,
                    calculated_tier: null,
                    final_tier: null,
                    forceCreateNew: false,
                  });
                  API.loadDropdownOptions().then(resp =>
                    this.setState({
                      contract_type: resp.contract_types.slice(-1)[0],
                      customer: resp.customers.slice(-1)[0],
                      dependency: resp.dependencies.slice(-1)[0],
                      mr: resp.mrs.slice(-1)[0],
                      schedule: resp.schedules.slice(-1)[0],
                      strategic: resp.strategics.slice(-1)[0],
                      sub_k_sc: resp.subkscs.slice(-1)[0],
                      technical: resp.technicals.slice(-1)[0],
                    })
                  );
                  API.loadProposalDropdownOptions().then(resp =>
                    this.setState({
                      proposal_contract_type: resp.proposal_contract_types.slice(
                        -1
                      )[0],
                      strategic_importance: resp.strategic_importances.slice(
                        -1
                      )[0],
                      program_type: resp.program_types.slice(-1)[0],
                      solution_type: resp.solution_types.slice(-1)[0],
                      teaming_content: resp.teaming_contents.slice(-1)[0],
                      international_domestic_commercial: resp.international_domestic_commercials.slice(
                        -1
                      )[0],
                      sole_source: resp.sole_sources.slice(-1)[0],
                      l3harris_role: resp.l3harris_roles.slice(-1)[0],
                    })
                  );

                  // eslint-disable-next-line no-restricted-globals
                  history.pushState(
                    { project_id: "" },
                    "Tiering",
                    `/score-calculator/`
                  );
                }
              }}
              isActive={is_active}
              activityButtonLocked={is_active_locked}
              setActive={value => this.setState({ is_active: value })}
              setActivityButtonLocked={value =>
                this.setState({ is_active_locked: value })
              }
              toggleIsActive={async () => {
                const {
                  is_active,
                  user,
                  project,
                  proj_description,
                  pa_number,
                } = this.state;
                // If transitioning from active --> inactive, also trigger a save.
                await this.setState({
                  buttonIsActive: BUTTON_STATE.PROCESSING,
                });

                if (is_active) {
                  API.markProjectInactive(project, user)
                    .then(() => this.setState({ is_active: false }))
                    .then(() => {
                      this.setState({ buttonIsActive: BUTTON_STATE.STANDBY });
                      toast.success(
                        `${proj_description} (${pa_number}) has been marked Inactive`
                      );
                    })
                    .then(() => {
                      API.loadProjectData(project).then(resp => {
                        this.setState({
                          ...resp,
                          last_editor: resp.last_edited_by,
                        });
                      });
                    });
                }
                // Just flip state, no save
                else {
                  await this.setState({ is_active: !is_active });
                  this.setState({ buttonIsActive: BUTTON_STATE.STANDBY });
                }
              }}
              toggleState={buttonIsActive}
              paNumber={pa_number}
              paNumberOnChange={event => {
                this.handleRecalculate(event, "pa_number", true);
              }}
              opCrmID={opportunity_id}
              opCrmIDOnChange={event => {
                this.handleRecalculate(event, "opportunity_id", true);
              }}
              sector={sector}
              sectorOnChange={event => {
                this.handleRecalculate(event, "sector");
              }}
              segment={segment}
              segmentOnChange={event => {
                this.handleRecalculate(event, "segment");
              }}
              projectType={project_type}
              onChangeProjectType={opt => {
                this.handleRecalculate(opt, "project_type");
              }}
              division={division}
              divisionOnChange={opt => this.setState({ division: opt.value })}
              majorProgram={mp}
              majorProgramOnChange={e => this.setState({ mp: e.target.value })}
              contractsManager={contracts_manager}
              contractsManagerOnChange={opt =>
                this.setState({ contractsManager: opt.value })
              }
              contractsManagerEmail={contracts_manager_email}
              contractsManagerEmailOnChange={opt =>
                this.setState({ contractsManagerEmail: opt.value })
              }
              financeManager={finance_manager}
              financeManagerOnChange={opt =>
                this.setState({ financeManager: opt.value })
              }
              financeManagerEmail={finance_manager_email}
              financeManagerEmailOnChange={opt =>
                this.setState({ financeManagerEmail: opt.value })
              }
              programManager={program_manager}
              programManagerOnChange={opt =>
                this.setState({ programManager: opt.value })
              }
              programManagerEmail={program_manager_email}
              programManagerEmailOnChange={opt =>
                this.setState({ programManagerEmail: opt.value })
              }
              contractValue={contract_value}
              contractValueOnChange={opt =>
                this.setState({ contractValue: opt.value })
              }
              startDate={start_date}
              startDateOnChange={opt => this.setState({ startDate: opt.value })}
              endDate={end_date}
              endDateOnChange={opt => this.setState({ endDate: opt.value })}
              businessUnit={business_unit}
              businessUnitOnChange={e =>
                this.setState({ business_unit: e.target.value })
              }
              contractType={proposal_contract_type}
              contractTypeOnChange={e => {
                this.setState({ proposal_contract_type: e });
                this.handleRecalculate(e, "proposal_contract_type", true, true);
              }}
              projectProposalValueOnChange={e => {
                this.setState({ annual_revenue_in_millions: e });
                this.handleRecalculate(
                  e,
                  "annual_revenue_in_millions",
                  true,
                  true
                );
              }}
              soleSourceOnChange={e => {
                this.setState({ sole_source: e });
                this.handleRecalculate(e, "sole_source", true, true);
              }}
              l3HarrisRoleOnChange={e => {
                this.setState({ l3harris_role: e });
                this.handleRecalculate(e, "l3arris_role", true, true);
              }}
              directSalesOnChange={e => {
                this.setState({ direct_sales: e });
                this.handleRecalculate(e, "direct_sales", true, true);
              }}
              iradProposalOnChange={e => {
                this.setState({ irad_proposal: e });
                this.handleRecalculate(e, "irad_proposal", true, true);
              }}
              capitalProposalOnChange={e => {
                this.setState({ capital_proposal: e });
                console.log(e);
                console.log(typeof e);
                this.handleRecalculate(e, "capital_proposal", true, true);
              }}
              internationalDomesticCommercialOnChange={e => {
                this.setState({ international_domestic_commercial: e });
                this.handleRecalculate(
                  e,
                  "international_domestic_commercial",
                  true,
                  true
                );
              }}
              sectorAutoOnChange={e => {
                this.setState({ sector: e });
                this.handleRecalculate(e, "sector", true, true);
              }}
              searchProjectsModalVisible={searchProjectsModalVisible}
              setSearchProjectsModalVisible={x =>
                this.setState({ searchProjectsModalVisible: x })
              }
              newProjectModalVisible={newProjectModalVisible}
              setNewProjectModalVisible={x =>
                this.setState({ newProjectModalVisible: x })
              }
              toggleVisibleModals={() => {
                this.setState({
                  newProjectModalVisible: !newProjectModalVisible,
                  searchProjectsModalVisible: !searchProjectsModalVisible,
                });
              }}
            />
            <CostField
              project={project}
              projectType={project_type}
              iradCost={irad_current_fy_cost}
              iradCostOnChange={event => {
                this.handleRecalculate(event, "irad_current_fy_cost", true);
              }}
              programRevenue={annual_revenue_in_millions}
              programRevenueOnChange={event => {
                this.handleRecalculate(
                  event,
                  "annual_revenue_in_millions",
                  true
                );
              }}
              programOI={annual_oi_annual_gross_margin_in_millions}
              programOIOnChange={event => {
                this.handleRecalculate(
                  event,
                  "annual_oi_annual_gross_margin_in_millions",
                  true
                );
              }}
              forceCreateNew={forceCreateNew}
            />

            <UserIdentification
              user={user}
              userOnChange={event =>
                this.setState({ last_edited_by: event.target.value })
              }
              project={project}
              lastEditor={last_editor}
              lastEditedAt={last_edited_at}
              forceCreateNew={forceCreateNew}
            />
          </div>
          <div className="column" style={{ flexGrow: 10 }}>
            <Questionnaire
              project_type={project_type}
              // Project Name - For purposes of validating dropdowns
              project={project}
              // Contract Type
              proposalContractType={proposal_contract_type}
              proposalContractTypeOnChange={e => {
                this.handleRecalculate(e, "proposal_contract_type");
              }}
              proposalContractTypes={proposal_contract_types}
              // Strategic Importance
              strategicImportance={strategic_importance}
              strategicImportanceOnChange={e => {
                this.handleRecalculate(e, "strategic_importance");
              }}
              strategicImportances={strategic_importances}
              // Program Type
              programType={program_type}
              programTypeOnChange={e => {
                this.handleRecalculate(e, "program_type");
              }}
              programTypes={program_types}
              // Solution Type
              solutionType={solution_type}
              solutionTypeOnChange={e => {
                this.handleRecalculate(e, "solution_type");
              }}
              solutionTypes={solution_types}
              // Teaming Content
              teamingContent={teaming_content}
              teamingContentOnChange={e => {
                this.handleRecalculate(e, "teaming_content");
              }}
              teamingContents={teaming_contents}
              // International Domestic Commercial
              internationalDomesticCommercial={
                international_domestic_commercial
              }
              internationalDomesticCommercialOnChange={e => {
                this.handleRecalculate(e, "international_domestic_commercial");
              }}
              internationalDomesticCommercials={
                international_domestic_commercials
              }
              // Sole Source
              soleSource={sole_source}
              soleSourceOnChange={e => {
                this.handleRecalculate(e, "sole_source");
              }}
              soleSources={sole_sources}
              // L3Harris Role
              l3HarrisRole={l3harris_role}
              l3HarrisRoleOnChange={e => {
                this.handleRecalculate(e, "l3harris_role");
              }}
              l3HarrisRoles={l3harris_roles}
              // Direct Sales
              directSales={direct_sales}
              directSalesOnChange={event => {
                this.handleRecalculate(event, "direct_sales", true);
              }}
              iradProposal={irad_proposal}
              iradProposalOnChange={event => {
                this.handleRecalculate(event, "irad_proposal", true);
              }}
              capitalProposal={capital_proposal}
              capitalProposalOnChange={event => {
                this.handleRecalculate(event, "capital_proposal", true);
              }}
              forceCreateNew={forceCreateNew}
              // Contract Type
              contractType={contract_type}
              contractTypes={contract_types}
              contractTypeOnChange={e => {
                this.handleRecalculate(e, "contract_type");
              }}
              // Customer
              customer={customer}
              customers={customers}
              customerOnChange={e => {
                this.handleRecalculate(e, "customer");
              }}
              // Dependency
              dependency={dependency}
              dependencies={dependencies}
              dependencyOnChange={e => {
                this.handleRecalculate(e, "dependency");
              }}
              // MR
              mr={mr}
              mrs={mrs}
              mrOnChange={e => {
                this.handleRecalculate(e, "mr");
              }}
              // Schedule
              schedule={schedule}
              schedules={schedules}
              scheduleOnChange={e => {
                this.handleRecalculate(e, "schedule");
              }}
              // Strategic
              strategic={strategic}
              strategics={strategics}
              strategicOnChange={e => {
                this.handleRecalculate(e, "strategic");
              }}
              // Sub K/SC
              sub_k_sc={sub_k_sc}
              sub_k_scs={subkscs}
              sub_k_scOnChange={e => {
                this.handleRecalculate(e, "sub_k_sc");
              }}
              // Technical
              technical={technical}
              technicals={technicals}
              technicalOnChange={e => {
                this.handleRecalculate(e, "technical");
              }}
              forceCreateNew={forceCreateNew}
            />
            <ResultsSection
              project_type={project_type}
              impact={impact}
              risk={risk}
              tier={calculated_tier}
              finalTier={final_tier}
            />
            <Comment
              comments={comments}
              CommentOnChange={event => {
                this.setState({ comments: event ? event.target.value : "" });
              }}
            />
            <Overrides
              proposedTier={proposed_tier}
              proposedTierOnChange={opt => {
                this.setState({
                  proposed_tier: opt ? opt.value : null,
                });
                this.handleRecalculate(opt, "proposed_tier");
              }}
              proposedTierJustification={proposed_tier_justification}
              proposedTierJustificationOnChange={opt => {
                this.setState({
                  proposed_tier_justification: opt ? opt.value : null,
                });
              }}
              overrideTier={override_tier}
              overrideTierOnChange={opt => {
                console.log("OVERRIDE UPDATED!");
                this.setState({
                  override_tier: opt ? opt.value : null,
                });

                this.handleRecalculate(opt, "override_tier");
              }}
            />
          </div>
        </div>
        <Button
          style={{ fontSize: "1.3em" }}
          disabled={this.isSaveDisabled(this.state)}
          onClick={this.onSaveClicked}
          status={buttonSave}
        >
          Save to Database
        </Button>
        <ToastContainer />
        {/* Passing `true` to saveToDatabase forces API to create a
            new row rather than editing the existing one.      */}
        <SelectSaveActionModal
          visible={saveModalVisible}
          newName={proj_description}
          oldName={oldName}
          buttonCancelAction={() => this.setState({ saveModalVisible: false })}
          buttonSaveAction={() => {
            const { proj_description } = this.state;
            this.saveToDatabase().then(() => {
              this.setState({
                saveModalVisible: false,
                oldName: proj_description,
                projectNameEdited: false,
              });
            });
          }}
          buttonCreateAction={() => {
            const { proj_description } = this.state;
            this.saveToDatabase(true).then(() => {
              this.setState({
                saveModalVisible: false,
                oldName: proj_description,
                projectNameEdited: false,
              });
            });
          }}
        />
      </>
    );
  }
}

export default Calculator;
