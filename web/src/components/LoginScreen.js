import React, { useState } from "react";
import styled from "styled-components";

import logo from "../assets/L3Harris_nexus_rgb.png";
import { InputField } from "./StyledComponents";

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

const SubTitle = styled.label`
  color: var(--color-stealth-lightest);
  font-weight: bold;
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

const Button = styled.button`
  width: 100%;
  background-color: var(--color-light-grey);
  color: var(--color-stealth);

  &:hover {
    background-color: var(--color-data-blue);
    color: var(--color-stealth);
  }
`;

const LoginScreen = ({
  appName,
  endpointAuthenticate,
  setResponse,
  devMode,
}) => {
  const [message, setMessage] = useState(""); // for message to render to user
  const [messageType, setMessageType] = useState(""); // success, error, etc

  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");

  return (
    <LoginBackground className={devMode ? "devmode" : null}>
      <ContentBox className="box">
        <TextCentered>
          <Title>{appName}</Title>
          <br />
          <Logo src={logo} alt="nexus.l3harris.com" />
          <br />
          <SubTitle>
            {devMode
              ? "Running in Dev Mode - Enter any username you like"
              : "Please Log In using your L3Harris Windows Credentials"}
          </SubTitle>
        </TextCentered>
        <Divider />
        <form
          style={{ padding: "1em 0" }}
          onSubmit={event => {
            event.preventDefault();
            endpointAuthenticate(user, pass);
          }}
        >
          <InputField
            title="Username"
            value={user}
            onChange={e => setUser(e.target.value)}
            debounce={true}
            debounceTimeout={100}
          />
          <InputField
            title="Password"
            type="password"
            disabled={devMode}
            value={pass}
            onChange={e => setPass(e.target.value)}
            debounce={true}
            debounceTimeout={100}
          />
          <Button className="button">Log In</Button>
        </form>
      </ContentBox>
    </LoginBackground>
  );
};

export default LoginScreen;
