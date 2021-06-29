/* eslint-disable import/prefer-default-export */
/**
 * @template T
 *
 * Log values to the console along with a provided label.
 *
 * @param {string} tag A label to prepend to each log message.
 * @returns {function(T): T} An identity function that labels logged values
 *  with a provided label before returning them.
 *
 * @example Create multiple instances for different types of messages
 * const errorLogger = tagValue("ERROR");
 * const infoLogger = tagValue("INFO");
 *
 * const err = errorLogger("this is an error msg") // logs "ERROR this is an error msg"
 * const info = infoLogger("this is an info msg") // logs "INFO this is an info msg"
 * console.log(err) // "this is an error msg"
 * console.log(info) // "this is an info msg"
 *
 * @example Log values in a promise chain
 * async () => {
 *  const a = await axios.get("/stuff").then(resp => resp.data).then(tagValue("Stuff")) // if resp.data = [1, 2, 3], logs "Stuff [1, 2, 3]"
 *  console.log(a) // "[1, 2, 3]"
 * }
 *
 */
export const tagValue = tag => value => {
  if (process.env.NODE_ENV === "development") {
    console.log(
      `%c${tag}`,
      // TODO: Maybe make style configurable? Preconfigured styles, maybe?
      "background: #3273dc; color: #fff; padding: 4px; border-radius: 8px;",
      value
    );
  }
  return value;
};

export const logWithTag = (tag, ...data) => {
  if (process.env.NODE_ENV === "development") {
    console.log(
      `%c${tag}`,
      "background: #3273dc; color: #fff; padding: 4px; border-radius: 8px;",
      ...data
    );
  }
};
