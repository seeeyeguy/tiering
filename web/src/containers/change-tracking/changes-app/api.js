import axios from "axios";
import { saveAs } from "file-saver";

import API from "../../../utils/api";

export const getChangedInDateRange = (startDate, endDate, onlyNew = false) => {
  return axios
    .post(API.CHANGE_TRACKING.v1.GET_CHANGED, {
      start_date: startDate,
      end_date: endDate,
      new_only: onlyNew,
    })
    .then(resp => resp.data)
    .then(resp => {
      console.log(" - Get Changed in Range - ");
      console.log(resp);
      return resp;
    });
};

export const getNewInDateRange = (startDate, endDate) => {
  return getChangedInDateRange(startDate, endDate, true);
};

export const getQueryExport = (startDate, endDate, onlyNew) => {
  return axios
    .get(API.CHANGE_TRACKING.v1.GET_QUERY_EXPORT, {
      responseType: "blob",
      params: {
        start_date: startDate,
        end_date: endDate,
        new_only: onlyNew,
      },
    })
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
