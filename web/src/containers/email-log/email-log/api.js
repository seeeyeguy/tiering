import axios from "axios";
import { saveAs } from "file-saver";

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

export const getEmailLogExport = (
  startDate,
  endDate,
  result,
  recipients,
  projectName,
  paNumber,
  emailType
) => {
  console.log("--- GET EXPORT ---");
  console.log({
    startDate,
    endDate,
    result,
    recipients,
    projectName,
    paNumber,
    emailType,
  });

  return axios
    .post(
      API.SCORE_CALCULATOR.v1.EXPORT_EMAIL_LOG,
      {
        startDate,
        endDate,
        result,
        recipients,
        projectName,
        paNumber,
        emailType,
      },
      {
        responseType: "blob",
      }
    )
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => {
      const filename = resp.headers["content-disposition"]
        .split("filename=")[1]
        .replace(/"/g, "");
      const blob = new Blob([resp.data], {
        type: "application/vnd.ms-excel;charset=utf-8",
      });
      saveAs(blob, filename);
    })
    .catch(err => {
      console.log(err);
    });
};

export const getMissingExport = () => {
  console.log("--- GET EXPORT ---");

  return axios
    .post(
      API.SCORE_CALCULATOR.v1.EXPORT_MISSING_PM,
      {},
      {
        responseType: "blob",
      }
    )
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => {
      const filename = resp.headers["content-disposition"]
        .split("filename=")[1]
        .replace(/"/g, "");
      const blob = new Blob([resp.data], {
        type: "application/vnd.ms-excel;charset=utf-8",
      });
      saveAs(blob, filename);
    })
    .catch(err => {
      console.log(err);
    });
};

export const getCompleteExport = () => {
  return axios
    .post(
      API.SCORE_CALCULATOR.v1.COMPLETE_DATA_EXPORT,
      {},
      {
        responseType: "blob",
      }
    )
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => {
      const filename = resp.headers["content-disposition"]
        .split("filename=")[1]
        .replace(/"/g, "");
      const blob = new Blob([resp.data], {
        type: "application/vnd.ms-excel;charset=utf-8",
      });
      saveAs(blob, filename);
    })
    .catch(err => {
      console.log(err);
    });
};
