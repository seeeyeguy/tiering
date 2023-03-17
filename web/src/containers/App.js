import React, { useState, useEffect } from "react";
import axios from "axios";
import { BrowserRouter, Switch, Route, Redirect } from "react-router-dom";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationCircle } from "@fortawesome/free-solid-svg-icons";

import "bulma/css/bulma.min.css";
import "bulmaswatch/yeti/bulmaswatch.min.css";
import "semantic-ui-css/semantic.min.css";

import "styles/global.css";
import "styles/utils.css";
import "styles/colors.css";

import { authActions } from "authSlice";
import { useAppDispatch } from "appStore";
import API from "utils/api";
import MainLayout from "components/MainLayout";
import LoginScreen from "components/LoginScreen";
import ScoreCalculator from "containers/score-calculator";
import EnterpriseRecord from "containers/enterprise-record";
import ChangeTracking from "containers/change-tracking";
import EmailLog from "containers/admin";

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

      <a href="https://uspby1lnhdped04.gcsd.harris.com:40000/">
        Click Here to go to live Tiering site
      </a>

      <FontAwesomeIcon icon={faExclamationCircle} />
      <label>DEMO SITE</label>
      <FontAwesomeIcon icon={faExclamationCircle} />
    </Banner>
  );
};

const RenderIfLoggedIn = (mode, useSignIn, child) => {
  // Make API call to server to verify user is logged in
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    axios
      .get(API.AUTH.v1.GET_IS_AUTHENTICATED)
      .then(resp => resp.data)
      .then(resp => {
        if (resp.is_authenticated) {
          setAuthenticated(resp.is_authenticated);
        } else {
          setAuthenticated(false);
        }
      });
  }, [mode, useSignIn]);

  if (authenticated) {
    return child;
  }
  return <LoginScreen appName="Tiering" devMode={mode === "dev"} />;
};

function App() {
  const [mode, setMode] = useState(null);
  const [apiServer, setApiServer] = useState("");
  const [user, setUser] = useState("");
  const appDispatch = useAppDispatch();

  const [useSignIn, setUseSignIn] = useState(true);

  useEffect(() => {
    axios
      .get(API.AUTH.v1.GET_IS_AUTHENTICATED)
      .then(resp => resp.data)
      .then(resp => {
        if (resp.is_authenticated) {
          setUser(resp.username);
          appDispatch(authActions.setUser(resp.username));
        } else {
          setUser(!useSignIn ? "Developer" : "");
        }
      });
  }, [mode, useSignIn, appDispatch]);

  useEffect(() => {
    axios
      .get(API.AUTH.v1.GET_API_HOST)
      .then(resp => resp.data)
      .then(resp => setApiServer(resp.host));

    axios
      .get(API.TIERING.v1.GET_MODE)
      .then(resp => resp.data)
      .then(resp => {
        setMode(resp.mode);
        appDispatch(authActions.setMode(resp.mode));
        appDispatch(authActions.setSignIn(!resp.sign_in));
        if (resp.sign_in) {
          setUseSignIn(false);
          setUser("Developer");
          appDispatch(authActions.setUser("Developer"));
        }
      });
  }, [appDispatch]);

  console.log(`SITE MODE: ${mode}`);

  return (
    <BrowserRouter>
      {mode === "dev" ? <DemoBanner /> : null}
      {RenderIfLoggedIn(
        mode,
        useSignIn,
        <Switch>
          <Route exact path="/" component={() => <Redirect to="/score-calculator" />} />
          <Route
            exact
            path="/oidc/authenticate/"
            component={() => <Redirect to="/score-calculator" />}
          />
          <Route
            path="/login/unauthenticated"
            render={props => {
              return (
                <LoginScreen
                  appName="Tiering"
                  devMode={mode === "dev"}
                  errorText="Failed to log in. Please try again, if this error persists there may be a problem with sso.l3harris.com"
                />
              );
            }}
          />
          <Route
            path="/login/unauthorized_admin"
            render={props => {
              return (
                <LoginScreen
                  appName="Tiering"
                  devMode={mode === "dev"}
                  errorText="You do not have permission to access Tiering Admin features."
                />
              );
            }}
          />
          <Route
            path="/login/unauthorized"
            render={props => {
              return (
                <LoginScreen
                  appName="Tiering"
                  devMode={mode === "dev"}
                  errorText="You do not have permission to view this page. You may need to request access by putting in an EIT request to be added to the group 'USPBY1-Tiering_Users'"
                />
              );
            }}
          />
          <Route
            path="/login"
            render={props => {
              return <LoginScreen appName="Tiering" devMode={mode === "dev"} />;
            }}
          />
          <Route
            path="/score-calculator/:project_id"
            render={props => {
              return (
                <MainLayout
                  user={user}
                  linkLogout={`${apiServer}${API.AUTH.v1.OIDC_AUTHENTICATE}`}
                >
                  <ScoreCalculator {...props.match.params} />{" "}
                </MainLayout>
              );
            }}
          />
          <Route
            path="/score-calculator"
            render={() => {
              return (
                <MainLayout
                  user={user}
                  linkLogout={`${apiServer}${API.AUTH.v1.OIDC_AUTHENTICATE}`}
                >
                  <ScoreCalculator />
                </MainLayout>
              );
            }}
          />
          <Route
            path="/enterprise/:etr_id"
            render={props => {
              return (
                <MainLayout
                  user={user}
                  linkLogout={`${apiServer}${API.AUTH.v1.OIDC_AUTHENTICATE}`}
                >
                  <EnterpriseRecord {...props.match.params} />
                </MainLayout>
              );
            }}
          />
          <Route
            path="/enterprise"
            render={() => {
              return (
                <MainLayout
                  user={user}
                  linkLogout={`${apiServer}${API.AUTH.v1.OIDC_AUTHENTICATE}`}
                >
                  <EnterpriseRecord />
                </MainLayout>
              );
            }}
          />
          <Route
            path="/change-tracking/:mode"
            render={props => {
              return (
                <MainLayout
                  user={user}
                  linkLogout={`${apiServer}${API.AUTH.v1.OIDC_AUTHENTICATE}`}
                >
                  <ChangeTracking {...props.match.params} />
                </MainLayout>
              );
            }}
          />
          <Route
            path="/change-tracking"
            render={() => {
              return (
                <MainLayout
                  user={user}
                  linkLogout={`${apiServer}${API.AUTH.v1.OIDC_AUTHENTICATE}`}
                >
                  <ChangeTracking />
                </MainLayout>
              );
            }}
          />
          <Route
            path="/admin"
            render={() => {
              return (
                <MainLayout
                  user={user}
                  linkLogout={`${apiServer}${API.AUTH.v1.OIDC_AUTHENTICATE}`}
                >
                  <EmailLog />
                </MainLayout>
              );
            }}
          />
        </Switch>
      )}
      {mode === "dev" ? <DemoBanner /> : null}
      <ProprietaryNotice>L3Harris Proprietary Information</ProprietaryNotice>
    </BrowserRouter>
  );
}

export default App;
