/* eslint-disable camelcase */
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import Tippy from "@tippy.js/react";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { InfoField } from "../../../components/StyledComponents";

import { getConnStatus } from "./api";
import { connectionStatusToolTip } from "./ToolTipText";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCat, faNetworkWired } from "@fortawesome/free-solid-svg-icons";

// Indicators
const Centered = styled.div`
  position: relative;
  top: 45%;
  transform: translateY(-45%);
  text-align: left;
  color: var(--color-stealth);
  font-size: 1em;
`;

// Label with icon
const IsConnectedToggle = ({ title, isConnected, fontColor }) => {
  return (
    <>
      <label className="label">
        {title}
        {" -- "}
        {isConnected === "Connected" ? (
          <FontAwesomeIcon
            icon={faNetworkWired}
            title="Connection Established"
            style={{ color: "green" }}
          />
        ) : (
          <FontAwesomeIcon
            icon={faNetworkWired}
            title="Connection Not Found"
            style={{ color: "red" }}
          ></FontAwesomeIcon>
        )}
      </label>
    </>
  );
};
//<span className={[fa, fa_question].join(' ')} style:{{color: "#FFF"}} />

// Label with icon
const IsConnectedToggleColored = ({ title, isConnected, fontColor }) => {
  return (
    <>
      <label className="label" style={{ color: "yellow" }}>
        {title}
        {" -- "}
        {isConnected === "Connected" ? (
          <FontAwesomeIcon
            icon={faNetworkWired}
            title="Connection Established"
            style={{ color: "green" }}
          />
        ) : (
          <FontAwesomeIcon
            icon={faNetworkWired}
            title="Connection Not Found"
            style={{ color: "red" }}
          ></FontAwesomeIcon>
        )}
      </label>
    </>
  );
};

export const ConnectionIndicatorsShort = () => {
  const [crmIndicator, setCrmIndicator] = React.useState("");
  const [pmeomdIndicator, setPmeomdIndicator] = React.useState("");
  const [_warningText, setWarningText] = React.useState("");

  useEffect(() => {
    getConnStatus().then(resp => {
      if (resp.error !== undefined) {
        setWarningText(`Error: ${resp.error.message}`);
      } else {
        setWarningText("");
        if (resp.crmIndicator) setCrmIndicator(resp.crmIndicator);
        if (resp.pmeomdIndicator) setPmeomdIndicator(resp.pmeomdIndicator);
      }
    });
  });

  return (
    <TitledBox title="External Connection Indicators">
      <EqualColumns>
        <IsConnectedToggle
          title={`CRM (via FDW): ${crmIndicator}`}
          isConnected={crmIndicator}
        />
        <IsConnectedToggle
          title={`PMEO Metadata: ${pmeomdIndicator}`}
          isConnected={pmeomdIndicator}
        />
      </EqualColumns>
    </TitledBox>
  );
};

export const ConnectionIndicators = () => {
  const [crmIndicator, setCrmIndicator] = React.useState("");
  const [pmeomdIndicator, setPmeomdIndicator] = React.useState("");
  const [_warningText, setWarningText] = React.useState("");

  useEffect(() => {
    getConnStatus().then(resp => {
      if (resp.error !== undefined) {
        setWarningText(`Error: ${resp.error.message}`);
      } else {
        setWarningText("");
        if (resp.crmIndicator) setCrmIndicator(resp.crmIndicator);
        if (resp.pmeomdIndicator) setPmeomdIndicator(resp.pmeomdIndicator);
      }
    });
  });

  return (
    <TitledBox title="External Connection Indicators">
      {/* <EqualColumns>
        <Centered>CRM (via FDW): {crmIndicator}</Centered>
        <Centered>PMEO Metadata: {pmeomdIndicator}</Centered>
      </EqualColumns>
      <EqualColumns>
        <InfoField
          //title={`CRM (via FDW): ${crmIndicator}`}
          title="CRM (via FDW)"
          hoverText={connectionStatusToolTip}
          value={crmIndicator}
          debounce
          disabled={true}
        />
        <InfoField
          //title={`PMEO Metadata: ${pmeomdIndicator}`}
          title="PMEO Metadata"
          hoverText={connectionStatusToolTip}
          value={pmeomdIndicator}
          debounce
          disabled={true}
        />
      </EqualColumns> */}
      {/* <EqualColumns>
        <Centered>CRM (via FDW): {crmIndicator}</Centered>
        <Tippy
          content={crmIndicator}
          placement={"bottom-end"}
          delay={[,]}
        ></Tippy>
      </EqualColumns>
      <Centered>PMEO Metadata: {pmeomdIndicator}</Centered> */}
      <></>
      <IsConnectedToggle
        title={`CRM (via FDW): ${crmIndicator}`}
        isConnected={crmIndicator}
      />
      <IsConnectedToggle
        title={`PMEO Metadata: ${pmeomdIndicator}`}
        isConnected={pmeomdIndicator}
      />
      <InfoField
        //title={`CRM (via FDW): ${crmIndicator}`}
        title="CRM (via FDW)"
        hoverText={connectionStatusToolTip}
        value={crmIndicator}
        debounce
        disabled={true}
      />
      <InfoField
        //title={`PMEO Metadata: ${pmeomdIndicator}`}
        title="PMEO Metadata"
        hoverText={connectionStatusToolTip}
        value={pmeomdIndicator}
        debounce
        disabled={true}
      />
      {/* <InfoField
        title={`CRM (via FDW): ${crmIndicator}`}
        //title="CRM (via FDW)"
        hoverText={connectionStatusToolTip}
        //value={crmIndicator}
        omitDataEntry={true}
        debounce
        disabled={true}
      />
      <InfoField
        title={`PMEO Metadata: ${pmeomdIndicator}`}
        //title="PMEO Metadata"
        hoverText={connectionStatusToolTip}
        //value={pmeomdIndicator}
        omitDataEntry={true}
        debounce
        disabled={true}
      /> */}
    </TitledBox>
  );
};

export const ConnectionBanner = () => {
  const [crmIndicator, setCrmIndicator] = React.useState("");
  const [pmeomdIndicator, setPmeomdIndicator] = React.useState("");
  const [_warningText, setWarningText] = React.useState("");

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

  // useEffect(() => {
  //   getConnStatus().then(resp => {
  //     if (resp.crmIndicator) setCrmIndicator(resp.crmIndicator);
  //     if (resp.pmeomdIndicator) setPmeomdIndicator(resp.pmeomdIndicator);
  //   });
  // });

  useEffect(() => {
    getConnStatus().then(resp => {
      if (resp.error !== undefined) {
        setWarningText(`Error: ${resp.error.message}`);
      } else {
        setWarningText("");
        if (resp.crmIndicator) setCrmIndicator(resp.crmIndicator);
        if (resp.pmeomdIndicator) setPmeomdIndicator(resp.pmeomdIndicator);
      }
    });
  });

  return (
    <Banner>
      <EqualColumns>
        <IsConnectedToggleColored
          title={`CRM (via FDW): ${crmIndicator}`}
          isConnected={crmIndicator}
          fontColor="yellow"
        />
        <IsConnectedToggleColored
          title={`PMEO Metadata: ${pmeomdIndicator}`}
          isConnected={pmeomdIndicator}
          fontColor="yellow"
        />
      </EqualColumns>
    </Banner>
  );
};

//export default ConnectionIndicators;
