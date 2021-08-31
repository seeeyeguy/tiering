import axios from "axios";

/**
 * @typedef {object} AxiosFetchArgs
 * @property {string} url
 * @property {import("axios").Method} method
 * @property {any=} data
 */

/**
 * @param {{baseUrl?: string}} config Request configuration object.
 */
export const axiosBaseQuery = ({ baseUrl = "" }) => async (
  /** @type {AxiosFetchArgs} */ { url, method, data }
) => {
  try {
    const result = await axios({ url: baseUrl + url, method, data });
    return { data: result.data };
  } catch (axiosError) {
    /** @type {import("axios").AxiosError<any>} */
    const err = axiosError;
    return { error: { status: err.response?.status, data: err.response.config.data } };
  }
};
