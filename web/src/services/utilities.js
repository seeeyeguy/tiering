import { parseFloatField } from "utils/fieldHelpers";

/**
 * Creates a function that filters object properties by the provided list of keys.
 * @param keyList List of properties to filter by.
 */
export function filterState(keyList) {
  return state =>
    keyList.reduce((acc, key) => {
      const value = state[key];
      if (value !== undefined) {
        return { ...acc, [key]: value };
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
    irad_current_fy_cost: parseFloatField(project.irad_current_fy_cost, null),
  };
}
