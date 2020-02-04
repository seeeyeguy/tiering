import React from "react";
import styled, { css } from "styled-components";
import dimens from "../utils/dimens";
import BoxLayout from "./BoxLayout";

/**
 *  This component automatically grows to fill the space between the primary
 *  navbar and the tab bar.
 */
const TabWrapper = styled.div`
  --navbar-height: ${dimens.navbarHeight};
  --tabbar-height: ${dimens.tabbarHeight};
  --header-height: calc(var(--navbar-height) + var(--tabbar-height));
  min-height: calc(100vh - var(--header-height));
  position: relative;
  display: flex;
  flex-direction: column;
`;

export default TabWrapper;

/**
 *  This component is meant to always be a child of a TabWrapper. Comes
 *  pre-packaged under TabContainer.
 *
 *  Provides build-in styles to stretch out columns and their children.
 */
const TabBoxLayout = styled(BoxLayout)`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  margin-bottom: 0 !important;

  ${props =>
    props.stretch &&
    css`
      & > * {
        flex-grow: 1;
      }

      & > .columns {
        .column {
          display: flex;
          flex-direction: column;

          & > * {
            flex-grow: 1;
          }
        }
      }
    `}
`;


const TabBoxLayoutColumns = styled(BoxLayout)`
  display: flex;
  flex-direction: row;
  flex-grow: 1;
  margin-bottom: 0 !important;

  ${props =>
    props.stretch &&
    css`
      & > * {
        flex-grow: 1;
      }

      & > .columns {
        .column {
          display: flex;
          flex-direction: column;

          & > * {
            flex-grow: 1;
          }
        }
      }
    `}
`;

/**
 *  A package deal of TabWrapper and TabContainer. Use the `stretch` prop to
 *  trigger a stretching effect of children, including nested stretching of
 *  columns.
 */
const TabContainer = ({ children, stretch, ...rest }) => (
  <TabWrapper {...rest}>
    <TabBoxLayout stretch={stretch}>{children}</TabBoxLayout>
  </TabWrapper>
);

const TabContainerColumnView = ({ children, stretch, ...rest }) => (
  <TabWrapper {...rest}>
    <TabBoxLayoutColumns stretch={stretch}>{children}</TabBoxLayoutColumns>
  </TabWrapper>
);

export { TabContainer, TabContainerColumnView };
