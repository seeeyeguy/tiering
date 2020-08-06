import React, { useState, useEffect } from "react";
import axios from "axios";
import { BrowserRouter, Switch, Route, Redirect } from "react-router-dom";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationCircle } from "@fortawesome/free-solid-svg-icons";

import "bulma/css/bulma.min.css";
import "bulmaswatch/yeti/bulmaswatch.min.css";

import "../styles/global.css";
import "../styles/utils.css";
import "../styles/colors.css";

import API from "../utils/api";
import MainLayout from "../components/MainLayout";
import LoginScreen from "../components/LoginScreen";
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

const DemoBanner = () => {
  const Banner = styled.div`
    background-color: var(--color-stealth);
    color: var(--color-vibrant-red);
    width: 100%;
    text-align: center;
    font-weight: bold;
    font-size: 1.2em;

    label,
    a {
      padding-left: 0.75em;
      padding-right: 0.75em;
    }

    a:hover {
      color: var(--color-data-blue-light) !important;
    }

    a {
      text-decoration: underline;
    }
  `;

  return (
    <Banner>
      <FontAwesomeIcon icon={faExclamationCircle} />
      <label>DEMO SITE</label>
      <FontAwesomeIcon icon={faExclamationCircle} />

      <a href="http://uspby1lnhdped04.gcsd.harris.com:40000/">
        Click Here to go to live Tiering site
      </a>

      <FontAwesomeIcon icon={faExclamationCircle} />
      <label>DEMO SITE</label>
      <FontAwesomeIcon icon={faExclamationCircle} />
    </Banner>
  );
};

const RenderIfLoggedIn = child => {
  // Make API call to server to verify user is logged in
  const [authenticated, setAuthenticated] = useState(false);
  const [mode, setMode] = useState(null);

  const [useSignIn, setUseSignIn] = useState(true);

  useEffect(() => {
    axios
      .get(API.AUTH.v1.GET_IS_AUTHENTICATED)
      .then(resp => resp.data)
      .then(resp => {
        console.log("--- GET_IS_AUTHENTICATED ---");
        console.log(resp);
        if (resp.is_authenticated) {
          setAuthenticated(resp.is_authenticated);
        } else {
          setAuthenticated(!useSignIn);
        }
      });

    axios
      .get(API.TIERING.v1.GET_MODE)
      .then(resp => resp.data)
      .then(resp => {
        console.log("--- GET_MODE ---");
        console.log(resp);
        setMode(resp.mode);
        if (!resp.sign_in) {
          console.log("Detected not to use sign-in");
          setUseSignIn(false);
          setAuthenticated(true);
        }
      });
  }, [mode, useSignIn]);

  if (authenticated) {
    return child;
  } else {
    return <LoginScreen appName="Tiering" devMode={mode === "dev"} />;
  }
};

function App() {
  const [mode, setMode] = useState(null);
  const [apiServer, setApiServer] = useState("");
  const [user, setUser] = useState("");

  const [useSignIn, setUseSignIn] = useState(true);

  useEffect(() => {
    axios
      .get(API.AUTH.v1.GET_IS_AUTHENTICATED)
      .then(resp => resp.data)
      .then(resp => {
        console.log("--- GET_IS_AUTHENTICATED ---");
        console.log(resp);
        if (resp.is_authenticated) {
          setUser(resp.username);
        } else {
          setUser(!useSignIn ? "Developer" : "");
        }
      });

    axios
      .get(API.TIERING.v1.GET_MODE)
      .then(resp => resp.data)
      .then(resp => {
        console.log("--- GET_MODE ---");
        console.log(resp);
        setMode(resp.mode);
        if (!resp.sign_in) {
          console.log("Detected not to use sign-in");
          setUseSignIn(false);
          setUser("Developer");
        }
      });
  }, [mode, useSignIn]);

  useEffect(() => {
    axios
      .get(API.AUTH.v1.GET_API_HOST)
      .then(resp => resp.data)
      .then(resp => setApiServer(resp.host));

    axios
      .get(API.TIERING.v1.GET_MODE)
      .then(resp => resp.data)
      .then(resp => {
        console.log("--- GET_MODE ---");
        console.log(resp);
        setMode(resp.mode);
      });
  }, []);

  console.log(`SITE MODE: ${mode}`);

  return (
    <BrowserRouter>
      {mode === "dev" ? <DemoBanner /> : null}
      {RenderIfLoggedIn(
        <MainLayout
          user={user}
          linkLogout={`${apiServer}${API.AUTH.v1.OIDC_AUTHENTICATE}`}
        >
          <Switch>
            <Route exact path="/" component={() => <Redirect to="/login" />} />
            <Route
              exact
              path="/oidc/authenticate/"
              component={() => <Redirect to="/score-calculator" />}
            />
            <Route
              path="/login"
              render={props => {
                return (
                  <LoginScreen appName="Tiering" devMode={mode === "dev"} />
                );
              }}
            />
            <Route
              path="/score-calculator/:project_id"
              render={props => {
                return <ScoreCalculator {...props.match.params} />;
              }}
            />
            <Route
              path="/score-calculator"
              render={() => {
                return <ScoreCalculator />;
              }}
            />
            <Route
              path="/change-tracking/:mode"
              render={props => {
                return <ChangeTracking {...props.match.params} />;
              }}
            />
            <Route path="/change-tracking" component={ChangeTracking} />
          </Switch>
        </MainLayout>
      )}
      {mode === "dev" ? <DemoBanner /> : null}
      <ProprietaryNotice>L3Harris Proprietary Information</ProprietaryNotice>
    </BrowserRouter>
  );
}

export default App;
