// @flow
import axios from "axios";
import API from "utils/api";
import { tagValue } from "utils/logging";
import validApiKeys from "containers/score-calculator/calculator/resources/validAPIStateKeys.json";
import { conditionallyRedirect } from "utils/errorPageRedirect";
import {
  dropdownNormalizer,
  proposalDropdownKeys,
} from "containers/score-calculator/calculator/dropdowns";

const createError = (name: string = "Unknown", message: string = "Not specified") => {
  return { name, message };
};

/**
 * Return a function that reduces an object to contain only those properties whose
 * keys are included in `list`.
 */
function filterState(list: string[]): { [key: string]: any } {
  return state =>
    list.reduce((acc, key) => {
      const value = state[key];
      if (value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {});
}

const filterCalcTierState = filterState(validApiKeys.calculateTiering);

export const loadDropdownOptions = () => {
  return axios
    .get(API.SCORE_CALCULATOR.v1.DROPDOWN_OPTIONS)
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue("Dropdown Options"));
};

export const loadProposalDropdownOptions = () => {
  return axios
    .get(API.SCORE_CALCULATOR.v1.PROPOSAL_DROPDOWN_OPTIONS)
    .then(resp => resp.data)
    .then(dropdownNormalizer(proposalDropdownKeys))
    .then(tagValue("Proposal Dropdown Options"));
};

export const loadProjectData = project => {
  console.log(`- API.js: Load Project Data for [${project}] -`);
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, { project_id: project })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Project Data for [${project}]`));
};

export const loadProjectDataByNameAndPA = (name, pa) => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, {
      proj_description: name,
      pa_number: pa,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Project Data for [${name} (${pa})]`));
};

export const loadProjectDataByCrm = crm => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, {
      opportunity_id: crm,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Project Data for [(${crm})]`));
};

export const loadProjectDataByVersion = project_id => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, {
      version_id: project_id,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Project Data for [${project_id}]`));
};

export const calculateTiering = state => {
  const filteredState = filterCalcTierState(state);

  return axios
    .post(API.SCORE_CALCULATOR.v1.CALCULATE_TIERING, filteredState)
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Calculated Tiering for [${state.project}]`));
};

export const calculateAutoTier = payload => {
  const { contractType, contractValue, startDate, endDate } = payload;

  return axios
    .post(API.SCORE_CALCULATOR.v1.CALCULATE_AUTO_TIER, {
      contract_type: contractType,
      contract_value: contractValue,
      start_date: startDate,
      end_date: endDate,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Auto-Calculated Tier for Program`));
};

export const saveTiering = state => {
  const filteredState = filterCalcTierState(state);

  console.log(`- Saving Tiering for [${filteredState.project}] -`);
  console.log(filteredState);

  return axios
    .post(API.SCORE_CALCULATOR.v1.CALCULATE_TIERING, {
      ...filteredState,
      save: true,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Saved Tiering for [${state.project}]`));
};

export const saveAsNewTiering = state => {
  const filteredState = filterCalcTierState(state);

  console.log(`- Saving NEW Tiering for [${filteredState.project}] -`);
  console.log(filteredState);

  return axios
    .post(API.SCORE_CALCULATOR.v1.CALCULATE_TIERING, {
      ...filteredState,
      save: true,
      forceCreateNew: true,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Saved NEW Tiering for [${state.project}]`));
};

export const saveOverrideTier = payload => {
  const {
    proposedTier,
    proposedTierJustification,
    overrideTier,
    finalTier,
    projectId,
  } = payload;

  return axios
    .post(API.SCORE_CALCULATOR.v1.SAVE_OVERRIDE_TIER, {
      proposed_tier: proposedTier,
      proposed_tier_justification: proposedTierJustification,
      override_tier: overrideTier,
      final_tier: finalTier,
      project_id: projectId,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data);
};

export const validateOverride = password => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.VALIDATE_OVERRIDE_PASSWORD, { password })
    .catch(resp => conditionallyRedirect(resp))
    .then(() => {
      return true;
    })
    .catch(err => {
      if (err.response.status === 401) {
        return false;
      }
      throw err;
    });
};

export const markProjectInactive = (project, user) => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.MARK_PROJECT_INACTIVE, { project, user })
    .catch(() => {
      console.log(`${project} is already inactive`);
    });
};

export const searchProjects = query => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.SEARCH_PROJECTS, query)
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Search results for ${JSON.stringify(query)}`));
};

export const validatePartialProject = state => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.VALIDATE_PARIAL_PROJECT, state)
    .then(tagValue("validatePartialProject"))
    .catch(err => {
      console.log(err.response);
      return err.response;
    });
};

/**
 * Validate partial proposal with the provided opportunity ID. [^1]
 *
 * _**Note**: This function currently does not check to see if the ID is
 * blank. This leads to unnecessary requests as a blank ID will
 * always fail._
 *
 * @param {Object} state The request payload.
 * @param {string} state.opportunity_id A valid proposal CRM ID.
 */
export const validatePartialProposalProject = state => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.VALIDATE_PARIAL_PROPOSAL_PROJECT, state)
    .then(tagValue("validatePartialProposalProject"))
    .catch(err => {
      console.log(err.response);
      return err.response;
    });
};

export const getUser = () => {
  return axios.get(API.AUTH.v1.GET_IS_AUTHENTICATED).then(resp => resp.data);
};

export const getMode = () => {
  return axios.get(API.TIERING.v1.GET_MODE).then(resp => resp.data);
};

export const deleteProject = projectId => {
  return axios.post(API.SCORE_CALCULATOR.v1.DELETE_PROJECT, {
    project: projectId,
  });
};

export const checkIfPAActive = (paNumber, segment) => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.CHECK_IF_PA_ACTIVE, {
      pa_number: paNumber,
      segment,
    })
    .then(resp => resp.data);
};

export const checkIfCRMActive = crmID => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.CHECK_IF_CRM_ACTIVE, {
      crm_id: crmID,
    })
    .then(resp => resp.data);
};

export const getCRMData = (crmId, projectId) => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.CRM_DATA, {
      crm_id: crmId,
      project_id: projectId,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue("getCRMData"));
};

/**
 * Fetches external PMEO data.
 * @param {object} body The request body
 * @param {string} body.pa_number A project PA number.
 */
export const getPMEOData = async body => {
  try {
    const resp = await axios
      .post(API.SCORE_CALCULATOR.v1.PMEO_DATA, body)
      .then(tagValue("getPMEOData"));

    if (resp.status === 200) {
      return { data: resp.data };
    }

    return {
      data: resp.data,
      error: createError("PMEODataError", resp.data),
    };
  } catch (err) {
    return {
      data: "Unable to retrieve PMEO data.",
      error: createError(err.name, err.message),
    };
  }
};

/**
 * Fetches connectivity status for external data stores.
 */
export const getConnStatus = () => {
  return axios
    .get(API.TIERING.v1.GET_CONN_STATUS)
    .then(resp => resp.data)
    .catch(err => console.log(err));
};

export const fetchProjectId = (
  modalPaNumber,
  modalCrmId,
  projectType,
  projectPaNumber,
  projectCrmId
) => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_ID, {
      modal_pa_number: modalPaNumber,
      modal_opportunity_id: modalCrmId,
      project_type: projectType,
      project_pa_number: projectPaNumber,
      project_opportunity_id: projectCrmId,
    })
    .then(resp => resp.data)
    .catch(err => console.log(`Error getting project ID: ${err}`));
};
