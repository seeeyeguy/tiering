import axios from "axios";
import { saveAs } from "file-saver";

import API from "../../../utils/api";
import { conditionallyRedirect } from "../../../utils/errorPageRedirect";

// Just doing this to keep all API calls for this app in one place
export { loadProjectDataByVersion } from "../../score-calculator/calculator/api";

export const getChangedInDateRange = (
  startDate,
  endDate,
  source = "ALL",
  onlyNew = false
) => {
  return axios
    .post(API.CHANGE_TRACKING.v1.GET_CHANGED, {
      start_date: startDate,
      end_date: endDate,
      new_only: onlyNew,
      source,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(" - Get Changed in Range - ");
      console.log(resp);
      return resp;
    });
};

export const getNewInDateRange = (startDate, endDate, source) => {
  return getChangedInDateRange(startDate, endDate, source, true);
};

export const getQueryExport = (startDate, endDate, onlyNew, source) => {
  console.log("--- GET EXPORT ---");
  console.log({
    start_date: startDate,
    end_date: endDate,
    new_only: onlyNew,
    source,
  });

  return axios
    .post(
      API.CHANGE_TRACKING.v1.GET_QUERY_EXPORT,
      {
        start_date: startDate,
        end_date: endDate,
        new_only: onlyNew,
        source,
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

export const getDiffByIDs = (version_1, version_2) => {
  return axios
    .post(API.CHANGE_TRACKING.v1.DIFF_VERSIONS_BY_ID, {
      version_1,
      version_2,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(resp => {
      console.log(` - Diff Versions: [${version_1}, ${version_2}] - `);
      console.log(resp);
      return resp;
    });
};
