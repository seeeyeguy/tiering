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

export const refreshCompleteTieringTableReport = () => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.REFRESH_COMPLETE_TIERING_TABLE_REPORT)
    .then(resp => {
      return resp;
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

export const getEnterpriseTieringExport = () => {
  return axios
    .post(
      API.SCORE_CALCULATOR.v1.ENTERPRISE_TIERING_EXPORT,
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

export const fetchCompleteTieringTableReportTimestamp = () => {
  return axios
    .get(API.SCORE_CALCULATOR.v1.FETCH_COMPLETE_TIERING_TABLE_REPORT_TIMESTAMP)
    .then(resp => {
      return resp;
    });
};

export const getSummarizedExport = () => {
  return axios
    .post(
      API.SCORE_CALCULATOR.v1.SUMMARIZED_DATA_EXPORT,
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

export const validateTierOverride = () => {
  return axios
    .post(API.SCORE_CALCULATOR.v1.VALIDATE_TIER_OVERRIDE, {
      responseType: "blob",
    })
    .then(resp => {
      return resp;
    });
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

export const getPIMFilters = () => {
  console.log("--- GET PIM FILTERS ---");

  return axios.get(API.TIERING.v1.GET_PIM_FILTERS).then(({ data }) => data);
};

export const getUsePIMFilters = () => {
  console.log("--- GET USE PIM FILTERS ---");

  return axios.get(API.TIERING.v1.GET_USE_PIM_FILTERS).then(({ data }) => data);
};

export const updateUsePIMFilter = (id, pimFilter, usePimFilter) => {
  return axios
    .post(API.TIERING.v1.UPDATE_USE_PIM_FILTER, {
      use_filter_id: id,
      pim_filter: pimFilter,
      use_pim_filter: usePimFilter,
    })
    .then(({ data }) => {
      return {
        id: data.id,
        pimFilter: data.pim_filter,
        usePimFilter: data.use_pim_filter,
      };
    });
};

export const upsertPIMFilter = (id, pimFilter, pimFilterValue, deleteFilter) => {
  return axios
    .post(API.TIERING.v1.UPSERT_PIM_FILTER, {
      filter_id: id,
      pim_filter: pimFilter,
      pim_filter_value: pimFilterValue,
      delete_filter: deleteFilter,
    })
    .then(({ data }) => {
      return {
        id: data.id,
        pimFilter: data.pim_filter,
        pimFilterValue: data.pim_filter_value,
      };
    });
};

export const validateDuplicatePIMFilter = (id, pimFilter, pimFilterValue) => {
  return axios
    .post(API.TIERING.v1.VALIDATE_DUPLICATE_PIM_FILTER, {
      filter_id: id,
      pim_filter: pimFilter,
      pim_filter_value: pimFilterValue,
    })
    .then(({ data }) => data);
};

export const getCRMMappings = () => {
  console.log("--- GET CRM MAPPINGS ---");

  return axios.get(API.TIERING.v1.GET_CRM_MAPPINGS).then(({ data }) => data);
};

export const getPMEOMappings = () => {
  return axios.get(API.TIERING.v1.GET_PMEO_MAPPINGS).then(({ data }) => data);
};

export const upsertCRMMapping = (
  id,
  crmField,
  crmValue,
  tieringUiValue,
  deleteMapping
) => {
  return axios
    .post(API.TIERING.v1.UPSERT_CRM_MAPPING, {
      mapping_id: id,
      crm_field: crmField,
      crm_value: crmValue,
      tiering_ui_value: tieringUiValue,
      delete_mapping: deleteMapping,
    })
    .then(({ data }) => {
      return {
        id: data.id,
        crmField: data.crm_field,
        crmValue: data.crm_value,
        tieringUiValue: data.tiering_ui_value,
      };
    });
};

export const upsertPMEOMapping = (
  id,
  pmeoField,
  pmeoValue,
  tieringUiValue,
  deleteMapping
) => {
  return axios
    .post(API.TIERING.v1.UPSERT_PMEO_MAPPING, {
      mapping_id: id,
      pmeo_field: pmeoField,
      pmeo_value: pmeoValue,
      tiering_ui_value: tieringUiValue,
      delete_mapping: deleteMapping,
    })
    .then(({ data }) => {
      return {
        id: data.id,
        pmeoField: data.pmeo_field,
        pmeoValue: data.pmeo_value,
        tieringUiValue: data.tiering_ui_value,
      };
    });
};

export const getEmailSettings = () => {
  console.log("--- GET EMAIL SETTINGS ---");

  return axios.get(API.TIERING.v1.GET_EMAIL_SETTINGS).then(({ data }) => data);
};

export const updateEmailSetting = (id, emailType, role, sendEmailToRole) => {
  return axios
    .post(API.TIERING.v1.UPDATE_EMAIL_SETTING, {
      setting_id: id,
      email_type: emailType,
      role: role,
      send_email_to_role: sendEmailToRole,
    })
    .then(({ data }) => {
      return {
        id: data.id,
        emailType: data.email_type,
        role: data.role,
        sendEmailToRole: data.send_email_to_role,
      };
    });
};

export const clearEmailQueue = emailType => {
  return axios
    .post(API.TIERING.v1.CLEAR_EMAIL_QUEUE, {
      email_type: emailType,
    })
    .then(({ data }) => {
      return {
        numEmailsCleared: data,
      };
    });
};

export const validateDuplicateCRMMapping = (id, crmValue) => {
  return axios
    .post(API.TIERING.v1.VALIDATE_DUPLICATE_CRM_MAPPING, {
      mapping_id: id,
      crm_value: crmValue,
    })
    .then(({ data }) => data);
};

export const validateDuplicatePMEOMapping = (id, pmeoValue) => {
  return axios
    .post(API.TIERING.v1.VALIDATE_DUPLICATE_PMEO_MAPPING, {
      mapping_id: id,
      pmeo_value: pmeoValue,
    })
    .then(({ data }) => data);
};

export const getCRMMappingsExport = () => {
  console.log("--- GET CRM MAPPINGS EXPORT ---");

  return axios
    .post(
      API.TIERING.v1.GET_CRM_MAPPINGS_EXPORT,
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

export const getOrgData = () => {
  return axios.get(API.TIERING.v1.GET_ORG_DATA).then(({ data }) => data);
};

export const upsertOrgData = (id, sector, division, deleteOrgData) => {
  return axios
    .post(API.TIERING.v1.UPSERT_ORG_DATA, {
      orgdata_id: id,
      sector: sector,
      division: division,
      delete_orgdata: deleteOrgData,
    })
    .then(({ data }) => {
      return {
        id: data.id,
        sector: data?.sector,
        division: data?.division,
      };
    });
};

export const validateDuplicateOrgData = (id, sector, division) => {
  return axios
    .post(API.TIERING.v1.VALIDATE_DUPLICATE_ORG_DATA, {
      orgdata_id: id,
      sector: sector,
      division: division,
    })
    .then(({ data }) => data);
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
