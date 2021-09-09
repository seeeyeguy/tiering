import React from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { store } from "appStore";

const Wrapper = ({ children }) => {
  return <Provider store={store}>{children}</Provider>;
};

export const renderWithProvider = (ui, options) =>
  render(ui, { wrapper: Wrapper, ...options });
