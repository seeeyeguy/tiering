import React, { useState, useEffect } from "react";
import axios from "axios";
import styled from "styled-components";

import logo from "../assets/L3Harris_nexus_rgb.png";
import { InputField } from "./StyledComponents";
import API from "../utils/api";

const LoginBackground = styled.div`
  height: 100vh;
  &.devmode {
    height: calc(100vh - 54px) !important;
  }

  width: 100% !important;
  background-color: var(--color-stealth);
  padding: 10rem;
`;

const ContentBox = styled.div`
  background-color: var(--color-light-grey);
  margin-left: auto;
  margin-right: auto;
  min-width: 30em !important;
  width: 40%;
  border-radius: 0.2rem !important;
`;

const TextCentered = styled.div`
  width: 100%;
  text-align: center;
`;

const Title = styled.label`
  color: var(--color-stealth);
  font-weight: bold;
  font-size: 2em;
`;

const ErrorText = styled.label`
  color: var(--color-vibrant-red);
  font-size: 1em;
`;

const Logo = styled.img`
  width: 5em;
  height: 5em;
  padding: 0.5em;
`;

const Divider = styled.hr`
  background-color: var(--color-vibrant-red);
  padding-top: 0.1em;
  height: thin;
  margin: 0.2em 0.2em;
`;

const LoginLink = styled.a`
  width: 100%;
  background-color: var(--color-light-grey-dark) !important;
  border-color: var(--color-light-grey-darker) !important;
  color: var(--color-stealth);

  &:hover {
    background-color: var(--color-data-blue) !important;
    border-color: var(--color-data-blue-darker) !important;
    color: var(--color-stealth);
  }
`;

const LoginScreen = ({ appName, devMode, errorText = "" }) => {
  const [apiServer, setApiServer] = useState("");
  useEffect(() => {
    axios
      .get(API.AUTH.v1.GET_API_HOST)
      .then(resp => resp.data)
      .then(resp => setApiServer(resp.host));
  }, []);

  return (
    <LoginBackground className={devMode ? "devmode" : null}>
      <ContentBox className="box">
        <TextCentered>
          <Title>{appName}</Title>
          <br />
          <Logo src={logo} alt="nexus.l3harris.com" />
          {errorText !== "" ? (
            <>
              <br />
              <ErrorText>{errorText}</ErrorText>
            </>
          ) : (
            <></>
          )}
        </TextCentered>
        <Divider />
        <LoginLink
          className="button"
          href={`${apiServer}${API.AUTH.v1.OIDC_AUTHENTICATE}`}
        >
          Click Here to Sign In
        </LoginLink>
      </ContentBox>
    </LoginBackground>
  );
};

export default LoginScreen;
