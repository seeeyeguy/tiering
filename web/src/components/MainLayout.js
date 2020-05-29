import React from "react";
import axios from "axios";
import styled from "styled-components";
import { TabBar, Tab, TabHeader } from "@pmo-common/react-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationCircle } from "@fortawesome/free-solid-svg-icons";

import API from "../utils/api";
import NavBar from "./Navbar";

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

const MainLayout = ({ children }) => {
  const [mode, setMode] = React.useState(null);

  React.useEffect(() => {
    axios.get(API.TIERING.v1.GET_MODE).then(resp => {
      setMode(resp.data.mode);
    });
  }, []);

  console.log(`SITE MODE: ${mode}`);

  return (
    <>
      {mode === "dev" ? <DemoBanner /> : null}
      <NavBar />
      {children}
      {mode === "dev" ? <DemoBanner /> : null}
    </>
  );
};

export default MainLayout;
