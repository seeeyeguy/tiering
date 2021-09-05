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
 * Attempt to parse `field` as a `float`. If parse fails it returns `null`.
 *
 * @remarks
 * The initial intent was to format the revenue/cost fields to fixed floats with 2
 * fraction digits, however, those fields are supposed to be in the order of millions
 * of dollars. In that context, dropping fraction digits could lead to unexpected loss
 * of accuracy should the user save.
 *
 * @param {unknown} field
 */
export function parseFloatField(field) {
  if (field === null || field === undefined) {
    return null;
  }

  if (typeof field === "string") {
    const parsed = Number.parseFloat(field);
    return Number.isNaN(parsed) ? null : parsed;
  }

  return !Number.isNaN(field) && typeof field === "number" ? field : null;
}

/**
 * Attempt to parse `field` as a `number`. If parse fails it returns null;
 *
 * @param field Value to be parsed.
 */
export function parseNumberField(field) {
  if (field === null || field === undefined) {
    return null;
  }

  if (typeof field === "string") {
    const parsed = Number.parseInt(field, 10);
    return Number.isNaN(parsed) ? null : parsed;
  }

  return typeof field === "number" ? field : null;
}
