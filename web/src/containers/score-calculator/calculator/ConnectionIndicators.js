/* eslint-disable camelcase */
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import axios from "axios";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { InfoField } from "../../../components/StyledComponents";

import { getConnStatus } from "./api";
import { connectionStatusToolTip } from "./ToolTipText";

// Indicators
const Centered = styled.div`
  position: relative;
  top: 45%;
  transform: translateY(-45%);
  text-align: left;
  color: var(--color-stealth);
  font-size: 1em;
`;

const ConnectionIndicators = () => {
  const [crmIndicator, setCrmIndicator] = React.useState("");
  const [pmeomdIndicator, setPmeomdIndicator] = React.useState("");
  const [_warningText, setWarningText] = React.useState("");

  useEffect(() => {
    console.log("In ConnectionIndicators useEffect()");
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
        <Centered>CRM (via FDW): {crmIndicator}</Centered>
        <Centered>PMEO Metadata: {pmeomdIndicator}</Centered>
      </EqualColumns>
    </TitledBox>
  );
};

export default ConnectionIndicators;
