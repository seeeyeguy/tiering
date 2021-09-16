/* eslint-disable import/no-extraneous-dependencies */
import { setupWorker } from "msw";
import { calculatorHandlers } from "./calculator/handlers";

export const worker = setupWorker(...calculatorHandlers);
