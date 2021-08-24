export const makeSelectOptions = options => {
  if (Array.isArray(options)) return options.map(opt => ({ label: opt, value: opt }));
  return [];
};

/**
 * Check if a value is defined and not `null`.
 *
 * @template T
 * @param {T?} [value]
 * @returns {value is T}
 */
export function isNonNil(value) {
  if (value !== null && value !== undefined) {
    return true;
  }
  return value !== null && value !== undefined;
}

/**
 * Attempt to parse `field` as a `float`. If parse fails it returns `defaultValue` which
 * defaults to `NaN`.
 * @template {number} T
 * @param {unknown} field
 * @param {T} [defaultValue=NaN]
 */
export function parseFloatField(field, defaultValue = NaN) {
  if (field === null || field === undefined) {
    return defaultValue;
  }

  if (typeof field === "string") {
    const parsed = Number.parseFloat(field);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }

  return typeof field === "number" ? field : defaultValue;
}

/**
 * Attempt to parse `field` as a `number`. If parse fails, it returns `defaultValue`
 * which default to `NaN`.
 *
 * @param field Value to be parsed.
 * @param defaultValue Value returned if unable to parse `field` to a `float`.
 */
export function parseNumberField(field, defaultValue = NaN) {
  if (field === null || field === undefined) {
    return defaultValue;
  }

  if (typeof field === "string") {
    const parsed = Number.parseInt(field, 10);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }

  return typeof field === "number" ? field : defaultValue;
}
