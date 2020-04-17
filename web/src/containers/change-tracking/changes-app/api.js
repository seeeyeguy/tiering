import axios from "axios";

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
