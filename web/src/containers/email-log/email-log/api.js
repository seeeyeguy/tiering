import axios from "axios";

import API from "../../../utils/api";
import { conditionallyRedirect } from "../../../utils/errorPageRedirect";

export const searchEmailLog = (
  startDate,
  endDate,
  result,
  recipients,
  projectName,
  paNumber,
  emailType
) => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.SEARCH_EMAIL_LOG, {
      startDate,
      endDate,
      result,
      recipients,
      projectName,
      paNumber,
      emailType,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(" - Search Email Log - ");
      console.log(resp);
      return resp;
    });
};
