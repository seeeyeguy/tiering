export function filterState(keyList = []) {
  return state =>
    keyList.reduce((acc, key) => {
      const value = state[key];
      if (value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {});
}

/**
 * @template T
 * @param {T} tag
 * @param {(number|string)=} id
 */
export const provideTags = (tag, id) => {
  return id ? [{ id, type: tag }, tag] : [tag];
};
