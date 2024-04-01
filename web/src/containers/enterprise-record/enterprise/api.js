import axios from "axios";
import API from "utils/api";
import { tagValue } from "utils/logging";
import { conditionallyRedirect } from "utils/errorPageRedirect";

export const searchEnterpriseRecords = (query, onlyShowActive) => {
  return axios
    .post(API.TIERING.v1.SEARCH_ENTERPRISE_RECORDS, {
      query: query,
      only_show_active: onlyShowActive,
    })
    .catch(resp => conditionallyRedirect(resp))
    .then(resp => resp.data)
    .then(tagValue(`Search results for ${JSON.stringify(query)}`));
};

export const getEtrId = (modalEtrName, recordEtrName) => {
  return axios
    .post(API.TIERING.v1.GET_ETR_ID, {
      modal_etr_name: modalEtrName,
      record_etr_name: recordEtrName,
    })
    .then(resp => resp.data)
    .catch(err => console.log(`Error getting ETR ID: ${err}`));
};

export const validatePartialEtr = etrName => {
  return axios
    .post(API.TIERING.v1.VALIDATE_PARTIAL_ETR, {
      etr_name: etrName,
    })
    .then(tagValue("validatePartialEtr"))
    .catch(err => {
      console.log(err.response);
      return err.response;
    });
};

export const validateDuplicateEtrPaMapping = (mappingId, paNumber) => {
  return axios
    .post(API.TIERING.v1.VALIDATE_DUPLICATE_ETR_PA_MAPPING, {
      mapping_id: mappingId,
      pa_number: paNumber,
    })
    .then(({ data }) => {
      return {
        etrNumber: data.etr_number,
      };
    });
};

export const getEtrPaMappings = () => {
  return axios.get(API.TIERING.v1.GET_ETR_PA_MAPPINGS).then(({ data }) => data);
};

/**
 * Fetches the contract value from PMEO for an ETR.
 * @param {int} etrId The primary key of an Enterprise Record.
 * @returns The calculated contract value from PMEO for an ETR.
 */
export const getETRContractValueFromPMEO = async etrId => {
  try {
    const response = await axios(
      `${API.TIERING.v1.GET_ETR_CONTRACT_VALUE_FROM_PMEO}/${etrId}`
    );
    const data = await response.data;
    const { etr_contract_value: etrContractValue } = data;
    return etrContractValue;
  } catch (error) {
    console.error(error);
    throw new Error("An error occurred while fetching Contract Value from PMEO.");
  }
};

export const checkIfProgramInTiering = paNumber => {
  return axios
    .post(API.TIERING.v1.CHECK_IF_PROGRAM_IN_TIERING, { pa_number: paNumber })
    .then(({ data }) => {
      return {
        programInTiering: data.program_in_tiering,
        programNameFromTiering: data.program_name,
      };
    });
};

export const upsertEtrPaMapping = (
  id,
  etrNumber,
  paNumber,
  programName,
  programInTiering,
  oldPaNumber,
  deleteMapping
) => {
  return axios
    .post(API.TIERING.v1.UPSERT_ETR_PA_MAPPING, {
      mapping_id: id,
      etr_number: etrNumber,
      pa_number: paNumber,
      program_name: programName,
      program_in_tiering: programInTiering,
      old_pa_number: oldPaNumber,
      delete_mapping: deleteMapping,
    })
    .then(({ data }) => {
      return {
        id: data.id,
        etrNumber: data.etr_number,
        paNumber: data.pa_number,
        programName: data.program_name,
        programInTiering: data.program_in_tiering,
      };
    });
};

export const deleteEtrRecord = id => {
  return axios.post(API.TIERING.v1.DELETE_ENTERPRISE_RECORD, {
    etr_id: id,
  });
};
