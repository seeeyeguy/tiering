import { parseFloatField, isNonNil } from "utils/fieldHelpers";

const getDefaultCostRevenueFields = () => ({
  annual_oi_annual_gross_margin_in_millions: null,
  annual_revenue_in_millions: null,
});

/**
 * Parse and retrieve cost/revenue fields from state object. If a  field is not defined
 * or is not a valid `float`, `NaN` returned.
 */
export function extractCostRevenue(state) {
  if (typeof state !== "object" || Array.isArray(state) || !isNonNil(state)) {
    return getDefaultCostRevenueFields();
  }
  return {
    annual_oi_annual_gross_margin_in_millions: parseFloatField(
      state?.annual_oi_annual_gross_margin_in_millions
    ),
    annual_revenue_in_millions: parseFloatField(state?.annual_revenue_in_millions),
  };
}

export function extractEventValue(event, stateVar) {
  // If is null or undefined, simply return null as we do not allow undefined.
  if (event === null || event === undefined) {
    return null;
  }

  if (
    typeof event === "string" ||
    typeof event === "number" ||
    typeof event === "boolean"
  ) {
    return event;
  }

  if (typeof event === "object" && event.value) {
    // Currently, some callbacks return objects that unlike Events have a first level
    // property `value`. These callbacks have either been altered to return values in this
    // format by either use or one of our 3rd party libraries. Check for these first.
    return event.value;
  }

  // If the value is an Event type, return the value of the target. Note, for
  // now we do not need to worry about the `currentTarget` property but it may become
  // an issue in the future.
  if (typeof event === "object" && event?.target?.value !== undefined) {
    if (stateVar === "pa_number" || stateVar === "etr_number") {
      return event.target.value?.toUpperCase();
    }
    if (stateVar === "contract_value") {
      // Apply regex that removes all letters, commas, and "$" from the string,
      // then converts to a float.
      // We multiply by 1 to convert back to float after toFixed().
      return parseFloat(event.target.value.replace(/[A-Za-z,$]/g, "")).toFixed(2) * 1;
    }
    return event.target.value;
  }

  return null;
}
