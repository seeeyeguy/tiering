import axios from "axios";
import { saveAs } from "file-saver";

import API from "utils/api";
import { conditionallyRedirect } from "utils/errorPageRedirect";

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

export const getPursuitPrioritesExport = () => {
  console.log("--- GET PURSUIT PRIORITIES EXPORT ---");

  return axios
    .post(
      API.SCORE_CALCULATOR.v1.EXPORT_PURSUIT_PRIORITES,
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
    });
};

export const updateStrategicImportance = () => {
  return axios
    .post(
      API.SCORE_CALCULATOR.v1.UPDATE_STRATEGIC_IMPORTANCE,
      {
        filepath: "/app/score_calculator/cron/resources/Pursuit Priority.xlsx",
      },
      {
        responseType: "blob",
      }
    )
    .catch(err => {
      console.log(err);
    });
};

export const validateStrategicImportance = () => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.VALIDATE_STRATEGIC_IMPORTANCE, {
      responseType: "blob",
    })
    .then(resp => {
      return resp;
    });
};

export const fetchStrategicImportance = () => {
  return axios.post(
    API.SCORE_CALCULATOR.v1.FETCH_STRATEGIC_IMPORTANCE,
    {
      filepath: "/app/score_calculator/cron/resources/Pursuit Priority.xlsx",
    },
    {
      responseType: "blob",
    }
  );
};

export const getPIMIngestStats = () => {
  return axios.get(API.TIERING.v1.GET_PIM_INGEST_STATS).then(({ data }) => {
    return {
      numDays: data.num_days,
      numIngested: data.num_ingested,
      ingestDate: data.ingest_date,
    };
  });
};

export const getCRMMappingsExport = () => {
  console.log("--- GET CRM MAPPINGS EXPORT ---");

  return axios
    .post(
      API.TIERING.v1.GET_CRM_MAPPINGS,
      {},
      {
        responseType: "blob",
      }
    )
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => {
      console.log("Getting filename");
      console.log(resp);
      const filename = resp.headers["content-disposition"]
        .split("filename=")[1]
        .replace(/"/g, "");
      const blob = new Blob([resp.data], {
        type: "application/vnd.ms-excel;charset=utf-8",
      });
      saveAs(blob, filename);
    });
};

export const validateCRMMappings = () => {
  return axios
    .post(API.TIERING.v1.VALIDATE_CRM_MAPPINGS, {
      responseType: "blob",
    })
    .then(resp => {
      return resp;
    });
};

export const getUnmappedCRMDivisions = (startDate, endDate) => {
  console.log("--- GET UNMAPPED CRM DIVISIONS ---");

  return axios
    .post(API.TIERING.v1.GET_UNMAPPED_CRM_DIVISIONS, {
      start_date: startDate,
      end_date: endDate,
    })
    .then(resp => {
      return resp;
    });
};
