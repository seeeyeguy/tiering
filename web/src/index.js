import React from "react";
import ReactDOM from "react-dom";
import { UnsupportedBrowserMessage } from "@pmo-common/react-components";
import App from "./containers/App";

// Detect if user is using Internet Explorer 6-11
const isIE = /* @cc_on!@ */ false || !!document.documentMode;

ReactDOM.render(
  <>{isIE ? <UnsupportedBrowserMessage appName="Tiering" /> : <App />}</>,
  document.getElementById("root")
);
