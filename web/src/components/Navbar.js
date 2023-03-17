/* eslint-disable jsx-a11y/click-events-have-key-events */
// eslint-disable-next-line max-classes-per-file
import React, { createRef, useState, useEffect } from "react";
import axios from "axios";
import { NavLink } from "react-router-dom";
import styled from "styled-components";
import dimens from "../utils/dimens";
import logo from "../assets/L3Harris_logo_rev_rgb.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import API from "../utils/api";
import { GetIsAdmin } from "../containers/api";
import versionInfo from "../utils/version";

const NavBarBurger = ({ navMenu, navBarBurgerRef, children }) => {
  const [isActive, setActive] = useState(false);
  const navBarBurgerClass = "navbar-burger burger";
  const toggleNavClass = () => {
    navMenu.current.classList.toggle("is-active");
    setActive(!isActive);
  };

  const NavBurgerLink = styled.a`
    &:hover {
      color: var(--color-data-blue);
    }
  `;

  return (
    // eslint-disable-next-line jsx-a11y/anchor-is-valid
    <NavBurgerLink
      className={isActive ? `${navBarBurgerClass} is-active` : navBarBurgerClass}
      role="button"
      tabIndex={0}
      onClick={toggleNavClass}
      ref={navBarBurgerRef}
    >
      {children}
    </NavBurgerLink>
  );
};

const NavBarItem = ({ navBarBurger, url, children }) => {
  const NavBarLink = styled(NavLink)`
    outline: 0;
    border: none;
    -moz-outline-style: none;
  `;

  const active = {
    textDecoration: "underline var(--color-vibrant-red)",
    textUnderlinePosition: "under",
    textDecorationSkipInk: "auto",
  };

  const navBarItemClass = "navbar-item";
  const triggerHamburger = () => {
    navBarBurger.current.click();
  };
  return (
    // eslint-disable-next-line jsx-a11y/anchor-is-valid
    <NavBarLink
      to={url}
      className={`${navBarItemClass}`}
      role="button"
      tabIndex={0}
      onClick={triggerHamburger}
      activeStyle={active}
    >
      {children}
    </NavBarLink>
  );
};

const Styled = {
  Nav: styled.nav`
    background-color: var(--color-stealth) !important;
    color: var(--color-light-grey);
    border-bottom: thin solid var(--color-vibrant-red);
    height: ${dimens.navbarHeight};
  `,

  LogoWrapper: styled.ul`
    position: absolute;
    right: 12px;
    top: 8px;
  `,

  Logo: styled.img`
    height: 2.23em;
    margin: 8px 18px 0;
  `,

  H2: styled.h2`
    font-size: large;
    font-weight: bold;
    align-self: center;
    display: flex;
    margin: 0;
    padding-left: 5px;
    padding-right: 5px;
    text-transform: uppercase;
    color: var(--color-light-grey-light);

    /* The below disabled selecting this text */
    -webkit-touch-callout: none; /* iOS Safari */
    -webkit-user-select: none; /* Safari */
    -khtml-user-select: none; /* Konqueror HTML */
    -moz-user-select: none; /* Old versions of Firefox */
    -ms-user-select: none; /* Internet Explorer/Edge */
    user-select: none; /* Non-prefixed version, currently
                                  supported by Chrome, Opera and Firefox */
  `,

  H1: styled.h1`
    font-size: small;
    font-weight: bold;
    align-self: center;
    display: flex;
    margin: 0;
    padding-left: 0px;
    color: var(--color-light-grey-light);

    /* The below disabled selecting this text */
    -webkit-touch-callout: none; /* iOS Safari */
    -webkit-user-select: none; /* Safari */
    -khtml-user-select: none; /* Konqueror HTML */
    -moz-user-select: none; /* Old versions of Firefox */
    -ms-user-select: none; /* Internet Explorer/Edge */
    user-select: none; /* Non-prefixed version, currently
                                  supported by Chrome, Opera and Firefox */
  `,

  NavLink: styled.div`
    -webkit-user-select: none; /* Chrome/Safari */
    -moz-user-select: none; /* Firefox */
    -ms-user-select: none; /* IE10+ */

    font-size: small;
    font-weight: bold;
    align-self: center;
    display: flex;
    margin: 0.5rem 0.75rem;
    text-transform: uppercase;
    color: var(--color-light-grey);

    &:hover {
      color: var(--color-data-blue);
    }
  `,
  A: styled.a`
    font-size: small;
    font-weight: bold;
    align-self: center;
    display: flex;
    margin: 0.5rem 0.75rem;
    text-transform: uppercase;
    color: var(--color-light-grey);

    &:hover {
      color: var(--color-data-blue);
    }
  `,

  UserInfo: styled.div`
    margin: 0.3rem 0.75rem;
    font-weight: bold;
    color: var(--color-light-grey);
    height: fit-content;
    position: absolute !important;
    bottom: 0 !important;
    right: 0 !important;

    a {
      &:hover {
        color: var(--color-data-blue);
      }
    }
  `,
};

const Navbar = ({ user, linkLogout }) => {
  const [mode, setMode] = useState(null);
  const [userIsAdmin, setUserIsAdmin] = useState(false);
  useEffect(() => {
    axios
      .get(API.TIERING.v1.GET_MODE)
      .then(resp => resp.data)
      .then(resp => {
        setMode(resp.mode);
      });
  }, [mode]);

  useEffect(() => {
    GetIsAdmin().then(resp => {
      setUserIsAdmin(resp.is_admin);
    });
  }, []);

  const navBar = { menu: createRef(), hamburger: createRef() };
  return (
    <Styled.Nav className="navbar is-small">
      {/* Header */}

      <div className="navbar-brand">
        <div>
          <a href="https://nexus.l3harris.com">
            <Styled.Logo src={logo} alt="nexus.l3harris.com" />
          </a>
        </div>

        <span className="navbar-item" key="Common Activity Codes">
          <Styled.H2>Tiering</Styled.H2>
          <Styled.H1>
            v
            {mode === "dev"
              ? versionInfo.dev_version_string
              : versionInfo.version_string}
          </Styled.H1>
        </span>
        <NavBarBurger navMenu={navBar.menu} navBarBurgerRef={navBar.hamburger}>
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </NavBarBurger>
      </div>
      <div className="navbar-menu" ref={navBar.menu}>
        <div className="navbar-start">
          <NavBarItem
            navBarBurger={navBar.hamburger}
            url="/score-calculator"
            key="Forms"
          >
            <Styled.NavLink>Score Calculator</Styled.NavLink>
          </NavBarItem>
          <NavBarItem
            navBarBurger={navBar.hamburger}
            url="/enterprise"
            key="Enterprise"
          >
            <Styled.NavLink>Enterprise</Styled.NavLink>
          </NavBarItem>
          <NavBarItem
            navBarBurger={navBar.hamburger}
            url="/change-tracking"
            key="ChangeTracking"
          >
            <Styled.NavLink>Change Tracking</Styled.NavLink>
          </NavBarItem>

          {userIsAdmin ? (
            <NavBarItem navBarBurger={navBar.hamburger} url="/admin" key="Admin">
              <Styled.NavLink>Admin</Styled.NavLink>
            </NavBarItem>
          ) : (
            <></>
          )}
          {/* User at the end */}
        </div>
        <Styled.UserInfo>
          <FontAwesomeIcon icon={faUser} /> {` : ${user} | `}
          <a
            onClick={() => {
              axios.get(API.AUTH.v1.SIGN_OUT).then(() => {
                window.location.reload();
              });
            }}
            // Does not seem to work
            // href={linkLogout}
          >
            Sign Out
          </a>
        </Styled.UserInfo>
      </div>
    </Styled.Nav>
  );
};

export default Navbar;
