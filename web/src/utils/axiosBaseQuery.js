import axios from "axios";

/** @typedef {{url: string; method: import("axios").Method; data?: any}} Args */
/** @typedef {{data: unknown}} Result */

/**
 * @param {{baseUrl?: string}} config Request configuration object.
 */
export const axiosBaseQuery = ({ baseUrl = "" }) => async ({ url, method, data }) => {
  try {
    const result = await axios({ url: baseUrl + url, method, data });
    return { data: result.data };
  } catch (axiosError) {
    /** @type {import("axios").AxiosError<any>} */
    const err = axiosError;
    return { status: err.response?.status, data: err.response.config.data };
  }
};
