/* eslint-disable import/no-extraneous-dependencies */
import { rest } from "msw";
import { setupServer } from "msw/node";
import { calculatorHandlers } from "./calculator/handlers";

export const mockServer = setupServer(
  ...calculatorHandlers,
  rest.get("*", (req, res, ctx) => res(ctx.status(200), ctx.json({}))),
  rest.post("*", (req, res, ctx) => res(ctx.status(200), ctx.json({}))),
  rest.patch("*", (req, res, ctx) => res(ctx.status(200), ctx.json({}))),
  rest.put("*", (req, res, ctx) => res(ctx.status(200), ctx.json({}))),
  rest.delete("*", (req, res, ctx) => res(ctx.status(200), ctx.json({})))
);
