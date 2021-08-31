import { parseFloatField, isNonNil } from "utils/fieldHelpers";

const getDefaultCostRevenueFields = () => ({
  annual_oi_annual_gross_margin_in_millions: NaN,
  annual_revenue_in_millions: NaN,
  irad_current_fy_cost: NaN,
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
    irad_current_fy_cost: parseFloatField(state?.irad_current_fy_cost),
  };
}

export function extractEventValue(
  event,
  stateVar,
  isInput = false,
  called_direct = false
) {
  if (event === null) {
    return null;
  }

  if (!called_direct && isInput) {
    if (stateVar === "pa_number") {
      return event.target.value.toUpperCase();
    }
    return event.target.value;
  }
  if (!called_direct && !isInput && typeof event === "object") {
    return event.value;
  }
  return event;
}
