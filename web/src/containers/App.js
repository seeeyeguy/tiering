import React from "react";
import { BrowserRouter, Switch, Route, Redirect } from "react-router-dom";

import "bulma/css/bulma.min.css";
import "bulmaswatch/yeti/bulmaswatch.min.css";

import "../styles/global.css";
import "../styles/utils.css";
import "../styles/colors.css";

import MainLayout from "../components/MainLayout";
import ScoreCalculator from "./score-calculator";

// Based on preliminary research, it seems like we need to use <BrowserRouter>
// instead of <HashRouter>. See the following links:
//
// * https://stackoverflow.com/questions/51974369/hashrouter-vs-browserrouter
// * https://reacttraining.com/react-router/web/guides/basic-components/routers
//
// In case of the router not working in production when served by a webserver,
// consider switching to HashRouter.

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Switch>
          <Route
            exact
            path="/"
            component={() => <Redirect to="/score-calculator/" />}
          />
          <Route path="/score-calculator/" component={ScoreCalculator} />
        </Switch>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
