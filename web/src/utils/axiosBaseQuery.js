import axios from "axios";

export const axiosBaseQuery = ({ baseUrl = "" }) => async ({
  url,
  method,
  data,
}) => {
  try {
    const result = await axios({ url: baseUrl + url, method, data });
    return { data: result.data };
  } catch (axiosError) {
    /** @type {import("axios").AxiosError} */
    const err = axiosError;
    return {
      error: { status: err.response?.status, data: err.response?.data },
    };
  }
};
