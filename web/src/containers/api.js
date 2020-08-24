import axios from "axios";

import API from "../../../utils/api";
import validApiKeys from "./resources/validAPIStateKeys";

// eslint-disable-next-line import/prefer-default-export
export const Authenticate = () => {
  return axios.post(API.AUTH.v1.AUTHENTICATE);
};
