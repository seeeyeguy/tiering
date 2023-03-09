import { parseFloatField } from "utils/fieldHelpers";
import validApiKeys from "containers/score-calculator/calculator/resources/validAPIStateKeys.json";

/** @type {Array<keyof import("containers/score-calculator/calculator/types").CalculatorState>} */
const calculateTieringKeys = validApiKeys.calculateTiering;
const saveTieringKeys = validApiKeys.saveTiering;
const saveEnterpriseKeys = validApiKeys.saveEnterprise;

/**
 * @param {import("containers/score-calculator/calculator/types").CalculatorState} state
 * @returns {{[string]: any}}
 */
export function getCalcTieringData(state) {
  return calculateTieringKeys.reduce((acc, stateKey) => {
    const value = state[stateKey];
    if (value !== undefined) {
      acc[stateKey] = value;
    }
    return acc;
  }, {});
}

export function getSaveTieringData(state) {
  return saveTieringKeys.reduce((acc, stateKey) => {
    const value = state[stateKey];
    if (value !== undefined) {
      acc[stateKey] = value;
    }
    return acc;
  }, {});
}

export function getSaveEnterpriseData(state) {
  return saveEnterpriseKeys.reduce((acc, stateKey) => {
    const value = state[stateKey];
    if (value !== undefined) {
      acc[stateKey] = value;
    }
    return acc;
  }, {});
}

export const provideTags = (tag, id) => {
  return id ? [{ id, type: tag }, tag] : [tag];
};

export function parseCostRevenueFields(project) {
  return {
    ...project,
    annual_oi_annual_gross_margin_in_millions: parseFloatField(
      project.annual_oi_annual_gross_margin_in_millions,
      null
    ),
    annual_revenue_in_millions: parseFloatField(
      project.annual_revenue_in_millions,
      null
    ),
  };
}
