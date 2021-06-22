import { handlers as calcHandlers } from "containers/score-calculator/calculator/test/mocks/handlers";
import { mergeAll } from "utils/arrays";

export const handlers = mergeAll(calcHandlers);
