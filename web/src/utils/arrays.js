/**
 * Get the last element in a list.
 * @template T
 * @param {T[]} list
 */
export const last = (list = []) => list[list.length - 1];

/**
 * Get the first item in a list.
 * @template T
 * @param {T[]} list
 * @param {(value: T) => boolean} [predicate]
 */
export const first = (list, predicate) => {
  if (list === null || list === undefined) {
    return undefined;
  }

  if (predicate) {
    return list.find(predicate);
  }
  return list[0];
};

/**
 * Filter falsey items from a list.
 * @template T
 * @param {T[]} list
 */
export const filterFalsey = (list = []) => list.filter(Boolean);

/**
 * Merge multiple arrays
 * @template T
 * @param  {...T[]} lists
 */
export const mergeAll = (...lists) => {
  return lists.reduce((acc, curr) => {
    return acc.concat(curr);
  }, []);
};
