import "@testing-library/jest-dom";
import { mockServer } from "test/mocks/server";

console.log = jest.fn();
console.error = jest.fn();
console.info = jest.fn();

jest.setTimeout(30000);

beforeAll(() => mockServer.listen());
afterEach(() => mockServer.resetHandlers());
afterAll(() => mockServer.close());
