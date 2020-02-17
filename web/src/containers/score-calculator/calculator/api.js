import axios from "axios";

import API from "../../../utils/api";

// eslint-disable-next-line import/prefer-default-export
export const loadDropdownOptions = () => {
  return axios
    .get(API.SCORE_CALCULATOR.v1.DROPDOWN_OPTIONS)
    .then(resp => resp.data)
    .then(resp => {
      console.log("- Dropdown Options -");
      console.log(resp);
      return resp;
    });
};

export const loadProjectData = project => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.FETCH_PROJECT_DATA, { project_name: project })
    .then(resp => resp.data)
    .then(resp => {
      console.log(`- Project Data for [${project}] -`);
      console.log(resp);
      return resp;
    });
};
