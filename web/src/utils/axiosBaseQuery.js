import axios from "axios";
/** @typedef {{url: string; method: import("axios").Method; data?: any}} Args */
/** @typedef {{data: unknown}} Result */
/** @typedef {{status: number; data: any}} Error */
/**
 * @param {{baseUrl?: string}} config
 * @returns {import("@reduxjs/toolkit/dist/query").BaseQueryFn<Args, import("axios").AxiosResponse<any>, import("axios").AxiosError<any>}
 */
export const axiosBaseQuery = ({ baseUrl = "" }) => async ({ url, method, data }) => {
  try {
    const result = await axios({ url: baseUrl + url, method, data });
    return result;
  } catch (axiosError) {
    return axiosError;
  }
};
