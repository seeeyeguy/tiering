import React from "react";
import { BrowserRouter, Switch, Route, Redirect } from "react-router-dom";
import styled from "styled-components";

import "bulma/css/bulma.min.css";
import "bulmaswatch/yeti/bulmaswatch.min.css";

import "../styles/global.css";
import "../styles/utils.css";
import "../styles/colors.css";

import MainLayout from "../components/MainLayout";
import ScoreCalculator from "./score-calculator";
import ChangeTracking from "./change-tracking";

// Based on preliminary research, it seems like we need to use <BrowserRouter>
// instead of <HashRouter>. See the following links:
//
// * https://stackoverflow.com/questions/51974369/hashrouter-vs-browserrouter
// * https://reacttraining.com/react-router/web/guides/basic-components/routers
//
// In case of the router not working in production when served by a webserver,
// consider switching to HashRouter.

const ProprietaryNotice = styled.div`
  position: fixed;
  right: 0;
  bottom: 0;
  margin: 0.2em;
  font-weight: bold;
  color: black;
  text-decoration: underline var(--color-vibrant-red);
  background-color: #ffffffdd;
`;

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Switch>
          <Route
            exact
            path="/"
            component={() => <Redirect to="/score-calculator" />}
          />
          <Route
            path="/score-calculator/:project_id"
            render={props => {
              return <ScoreCalculator {...props.match.params} />;
            }}
          />
          <Route path="/score-calculator" component={ScoreCalculator} />
          <Route
            path="/change-tracking/:mode"
            render={props => {
              return <ChangeTracking {...props.match.params} />;
            }}
          />
          <Route path="/change-tracking" component={ChangeTracking} />
        </Switch>
      </MainLayout>
      <ProprietaryNotice>L3Harris Proprietary Information</ProprietaryNotice>
    </BrowserRouter>
  );
}

export default App;
