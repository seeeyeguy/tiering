import "react-app-polyfill/ie11";
import "react-app-polyfill/stable";
import React from "react";
import styled from "styled-components";
import superNexus from "../assets/L3Harris_Supernexus_Stealth_Lighter_RGB_Cropped_2.png";

const Page = styled.div`
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #ededed;
`;

const Banner = styled.div`
  height: fit-content;
  width: 100%;
  background-color: #172430;
  color: #ededed;
  text-align: center;
  font-weight: bold;
  margin-top: 12%;
  padding-top: 4em;
  padding-bottom: 4em;
  position: absolute;
  font-size: 2.2em;
  background-image: url(${superNexus});
  background-size: contain;
  background-repeat: no-repeat;
  background-position: right;
`;

const Header = styled.h1`
  font-weight: bold;
  font-size: 1.3em !important;
  color: #ff000a;
`;

function UnsupportedBrowserMessage() {
  console.log("IE Message!");
  return (
    <Page>
      <Banner>
        <Header>Common Activity Code does not support Internet Explorer</Header>
        Please use Google Chrome, Firefox or Microsoft Edge to view this page
      </Banner>
    </Page>
  );
}

export default UnsupportedBrowserMessage;
