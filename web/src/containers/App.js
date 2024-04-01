import axios from "axios";
import React, { useState, useEffect } from "react";
import { BrowserRouter, Switch, Route, Redirect } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationCircle } from "@fortawesome/free-solid-svg-icons";
import moment from "moment";
import styled from "styled-components";

import "bulma/css/bulma.min.css";
import "bulmaswatch/yeti/bulmaswatch.min.css";
import "semantic-ui-css/semantic.min.css";

import "styles/global.css";
import "styles/utils.css";
import "styles/colors.css";

import { useAppDispatch, useAppSelector } from "appStore";
import { authActions } from "authSlice";
import EmailLog from "containers/admin";
import EnterpriseRecord from "containers/enterprise-record";
import LoginScreen from "components/LoginScreen";
import MainLayout from "components/MainLayout";
import ChangeTracking from "containers/reports";
import ScoreCalculator from "containers/score-calculator";
import API from "utils/api";

// Based on preliminary research, it seems like we need to use <BrowserRouter>
// instead of <HashRouter>. See the following links:
//
// * https://stackoverflow.com/questions/51974369/hashrouter-vs-browserrouter
// * https://reacttraining.com/react-router/web/guides/basic-components/routers
//
// In case of the router not working in production when served by a webserver,
// consider switching to HashRouter.

// Time is in milliseconds.
const ONE_MINUTE = 60 * 1000;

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
  const auth = useAppSelector(s => s.auth);
  const appDispatch = useAppDispatch();
  const [useSignIn, setUseSignIn] = useState(true);

  // Re-initialize the currentUser each time the Gate renders.
  // This value is memoized in the useEffect call, so we can
  // easily tell if the User has changed if this value doesn't
  // match what is memoized.
  const currentUser = auth ? auth?.user : undefined;
  const timeout = auth?.userTimeout || null;

  useEffect(() => {
    axios.get(API.AUTH.v1.GET_IS_AUTHENTICATED).then(resp => {
      if (resp.data.is_authenticated) {
        setUser(resp.data.username);
        appDispatch(authActions.setUser(resp.data.username));
        appDispatch(authActions.setUserTimeout(resp.data.timeout));
      } else {
        setUser(!useSignIn ? "Developer" : "");
      }
    });
  }, [currentUser]);

  useEffect(() => {
    const sessionStart = `Welcome to Tiering!\n
    Your sesssion will end at ${moment.unix(timeout).format("hh:mm:ss a")}.`;
    const sessionWarn = (
      <div>
        <p>
          Your session will end in about 5 minutes, <b>be sure to save</b> and if
          needed, re-sign in.
        </p>
      </div>
    );

    // Calculate five minutes prior to session ending.
    const calculateWarning = timeout =>
      Math.floor(timeout * 1000 - Date.parse(new Date().toLocaleString())) -
      ONE_MINUTE * 5;

    // If the session is valid, inform the user when their session will end.
    if (timeout && timeout > Date.now() / 1000) {
      toast.info(sessionStart, {
        position: "top-center",
        autoClose: 8000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      });
    }

    // Warn user that their session will end soon.
    const warnSession = setTimeout(
      () => {
        if (timeout) {
          toast.info(sessionWarn, {
            position: "top-center",
            autoClose: 300000,
            hideProgressBar: false,
            closeOnClick: true,
            draggable: true,
            progress: undefined,
            theme: "dark",
          });
          setTimeout(() => {
            setUser("");
            appDispatch(authActions.setUser(""));
            appDispatch(authActions.setUserTimeout(null));
            window.location.reload();
          }, ONE_MINUTE * 5);
        }
      },
      timeout ? calculateWarning(timeout) : ONE_MINUTE * 25
    );

    return () => {
      clearTimeout(warnSession);
    };
  }, [timeout]);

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
      <ToastContainer />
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
            path="/reports/:mode"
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
            path="/reports"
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
