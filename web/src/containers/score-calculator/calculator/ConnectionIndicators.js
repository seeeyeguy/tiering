/* eslint-disable camelcase */
import React, { useEffect } from "react";
import Tippy from "@tippy.js/react";
import * as TIP from "./ToolTipText";
import { EqualColumns, TitledBox } from "@pmo-common/react-components";
import { FloatRightAnchor } from "../../../components/StyledComponents";

import { getConnStatus } from "./api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faNetworkWired,
  faInfoCircle,
} from "@fortawesome/free-solid-svg-icons";

const defaultIconColor = "var(--color-light-gray-darkest)";

// Renders an icon to indicate connectivity status
function connStatus(isConnected) {
  if (isConnected === "Connected") {
    return (
      <FontAwesomeIcon
        icon={faNetworkWired}
        title="Connection Established"
        style={{ color: "green" }}
      />
    );
  } else if (isConnected === "Disconnected") {
    return (
      <FontAwesomeIcon
        icon={faNetworkWired}
        title="Connection Not Found"
        style={{ color: "red" }}
      />
    );
  }

  return (
    <FontAwesomeIcon
      icon={faNetworkWired}
      title="Loading"
      style={{ color: "gray" }}
    />
  );
}

// Label with info bubble icon anchored right
const IsConnectedToggle = ({ title, isConnected, toolTipContent }) => {
  return (
    <label className="label">
      {title}
      {connStatus(isConnected)}
      <Tippy content={toolTipContent} placement="bottom-end" delay={[,]}>
        <FloatRightAnchor className="fas fa-info-circle">
          <FontAwesomeIcon
            className="fas"
            icon={faInfoCircle}
            style={{ color: defaultIconColor }}
          />
        </FloatRightAnchor>
      </Tippy>
    </label>
  );
};

// Title box with indicators for CRM and PMEO Metadata
const ConnectionIndicators = () => {
  const [crmIndicator, setCrmIndicator] = React.useState("Loading...");
  const [pmeomdIndicator, setPmeomdIndicator] = React.useState("Loading...");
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
    }, []);
  });

  return (
    <TitledBox title="External Connection Indicators">
      <IsConnectedToggle
        title={`CRM (via FDW): ${crmIndicator} `}
        isConnected={crmIndicator}
        toolTipContent={TIP.crmStatusToolTip}
      />
      <IsConnectedToggle
        title={`PMEO Metadata: ${pmeomdIndicator} `}
        isConnected={pmeomdIndicator}
        toolTipContent={TIP.pmeomdStatusToolTip}
      />
    </TitledBox>
  );
};

// Indicators placed in flexgrow column
const ConnIndFlexSection = () => {
  return (
    <>
      <div className="columns is-desktop">
        <div className="column">
          <ConnectionIndicators />
        </div>
        {/* flexGrow options: 3.5, 3 */}
        <div className="column" style={{ flexGrow: 3 }} />
      </div>
    </>
  );
};

export default ConnIndFlexSection;
