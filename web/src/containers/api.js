import axios from "axios";

import API from "../utils/api";

// eslint-disable-next-line import/prefer-default-export
export const Authenticate = () => {
  return axios.post(API.AUTH.v1.AUTHENTICATE);
};

export const GetIsAdmin = () => {
  return axios.get(API.AUTH.v1.GET_IS_ADMIN).then(resp => resp.data);
};
