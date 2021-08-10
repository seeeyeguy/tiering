import React from "react";
import ReactDOM from "react-dom";
import { Provider } from "react-redux";
import { UnsupportedBrowserMessage } from "@pmo-common/react-components";
import { store } from "./appStore";
import App from "./containers/App";

// Detect if user is using Internet Explorer 6-11
const isIE = /* @cc_on!@ */ false || !!document.documentMode;

ReactDOM.render(
  <>
    {isIE ? (
      <UnsupportedBrowserMessage appName="Tiering" />
    ) : (
      <Provider store={store}>
        <App />
      </Provider>
    )}
  </>,
  document.getElementById("root")
);
