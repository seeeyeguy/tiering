import React from "react";
import ReactDOM from "react-dom";
import App from "./containers/App";
import UnsupportedBrowserMessage from "./components/UnsupportedBrowserMessage";

// Detect if user is using Internet Explorer 6-11
const isIE = /* @cc_on!@ */ false || !!document.documentMode;

ReactDOM.render(
  <>{isIE ? <UnsupportedBrowserMessage /> : <App />}</>,
  document.getElementById("root")
);
