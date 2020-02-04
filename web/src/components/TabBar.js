/* eslint-disable react/no-children-prop */
import React from "react";
import { Route, NavLink } from "react-router-dom";
import styled from "styled-components";
import dimens from "../utils/dimens";

// This active tab/tabbar solution was inspired by this Github Issue:
// https://github.com/AlgusDark/bloomer/issues/67

const Styled = {
  ul: styled.ul`
    border-bottom-width: 0 !important;
  `,
  li: styled.li`
    height: ${dimens.tabbarHeight};

    a {
      height: ${dimens.tabbarHeight};
    }
  `,

  TabBar: styled.div`
    position: relative;
  `,
};

const Tab = ({ to, exact, children }) => (
  <Route
    path={to}
    exact={exact}
    children={({ match }) => (
      <Styled.li className={match ? "is-active" : ""}>
        <NavLink to={to} exact={exact}>
          {children}
        </NavLink>
      </Styled.li>
    )}
  />
);

const TabBar = ({ children }) => {
  return (
    <Styled.TabBar className="tabs is-boxed util-mb0">
      <Styled.ul>{children}</Styled.ul>
    </Styled.TabBar>
  );
};

const TabHeader = styled.span`
  font-weight: bold;
`;

export default TabBar;
export { Tab, TabHeader };
