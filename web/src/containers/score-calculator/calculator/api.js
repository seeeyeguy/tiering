import axios from "axios";

import API from "../../../utils/api";
import { conditionallyRedirect } from "../../../utils/errorPageRedirect";
import validApiKeys from "./resources/validAPIStateKeys";

// eslint-disable-next-line import/prefer-default-export
export const loadDropdownOptions = () => {
  return axios
    .get(API.SCORE_CALCULATOR.v1.DROPDOWN_OPTIONS)
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log("- Dropdown Options -");
      console.log(resp);
      return resp;
    });
};

export const loadProposalDropdownOptions = () => {
  return axios
    .get(API.SCORE_CALCULATOR.v1.PROPOSAL_DROPDOWN_OPTIONS)
    .then(resp => resp.data)
    .then(resp => {
      console.log("- Proposal Dropdown Options -");
      console.log(resp);
      return resp;
    });
};
export const loadProjectData = project => {
  console.log(`- API.js: Load Project Data for [${project}] -`);
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, { project_id: project })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(`- Project Data for [${project}] -`);
      console.log(resp);
      return resp;
    });
};

export const loadProjectDataByNameAndPA = (name, pa) => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, {
      proj_description: name,
      pa_number: pa,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(`- Project Data for [${name} (${pa})] -`);
      console.log(resp);
      return resp;
    });
};

export const loadProjectDataByCrm = crm => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, {
      opportunity_id: crm,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(`- Project Data for [(${crm})] -`);
      console.log(resp);
      return resp;
    });
};

export const loadProjectDataByVersion = project_id => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, {
      version_id: project_id,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(`- Project Data for [${project_id}] -`);
      console.log(resp);
      return resp;
    });
};

export const calculateTiering = state => {
  const filteredState = Object.keys(state)
    .filter(key => validApiKeys.calculateTiering.includes(key))
    .reduce((obj, key) => {
      obj[key] = state[key];
      return obj;
    }, {});

  return axios
    .post(API.SCORE_CALCULATOR.v1.CALCULATE_TIERING, filteredState)
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(`- Calculated Tiering for [${state.project}] -`);
      console.log(resp);
      return resp;
    });
};

export const saveTiering = state => {
  const filteredState = Object.keys(state)
    .filter(key => validApiKeys.calculateTiering.includes(key))
    .reduce((obj, key) => {
      obj[key] = state[key];
      return obj;
    }, {});

  console.log(`- Saving Tiering for [${filteredState.project}] -`);
  console.log(filteredState);

  return axios
    .post(API.SCORE_CALCULATOR.v1.CALCULATE_TIERING, {
      ...filteredState,
      save: true,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(`- Saved Tiering for [${state.project}] -`);
      console.log(resp);
      return resp;
    });
};

export const saveAsNewTiering = state => {
  const filteredState = Object.keys(state)
    .filter(key => validApiKeys.calculateTiering.includes(key))
    .reduce((obj, key) => {
      obj[key] = state[key];
      return obj;
    }, {});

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
    .then(resp => {
      console.log(`- Saved NEW Tiering for [${state.project}] -`);
      console.log(resp);
      return resp;
    });
};

export const validateOverride = password => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.VALIDATE_OVERRIDE_PASSWORD, { password })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => {
      return true;
    })
    .catch(err => {
      if (err.response.status === 401) {
        return false;
      }
    });
};

export const markProjectInactive = (project, user) => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.MARK_PROJECT_INACTIVE, { project, user })
    .catch(err => {
      console.log(`${project} is already inactive`);
    });
};

export const searchProjects = query => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.SEARCH_PROJECTS, query)
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(`- Search results for ${JSON.stringify(query)} -`);
      console.log(resp);
      return resp;
    });
};

export const validatePartialProject = state => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.VALIDATE_PARIAL_PROJECT, state)
    .then(resp => {
      console.log(resp);
      return resp;
    })
    .catch(err => {
      console.log(err.response);
      return err.response;
    });
};

export const validatePartialProposalProject = state => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.VALIDATE_PARIAL_PROPOSAL_PROJECT, state)
    .then(resp => {
      console.log(resp);
      return resp;
    })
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

export const getCRMData = (crmId, projectId) => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.CRM_DATA, {
      crm_id: crmId,
      project_id: projectId,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data);
};
