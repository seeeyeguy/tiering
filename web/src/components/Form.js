/* eslint-disable jsx-a11y/label-has-associated-control */
import React, { useState, useContext } from "react";
import styled from "styled-components";
import { components } from "react-select";
import AsyncSelect from "react-select/async";

const MAX_N_ITEMS = 25;
const Button = styled.button`
  background-color: var(--color-light-grey);

  &:hover {
    background-color: var(--color-data-blue) !important;
    color: var(--color-stealth) !important;
  }

  &:disabled:hover {
    background-color: unset !important;
    color: unset !important;
  }
`;

const Footer = styled.div`
  text-align: center;
  font-weight: bold;
  color: var(--color-stealth);
  background-color: var(--color-light-grey-light);
  border-top: 1px solid var(--color-light-grey-darker);
`;


// Horizontal Context
const HorizontalContext = React.createContext(false);

export default function Form({ horizontal, children, ...rest }) {
  return (
    <form {...rest}>
      <HorizontalContext.Provider value={horizontal}>
        {children}
      </HorizontalContext.Provider>
    </form>
  );
}

export function Submit({ label, disabled, className, ...rest }) {
  const horizontal = useContext(HorizontalContext);
  return (
    <div className={`field ${horizontal ? "is-horizontal" : ""}`}>
      <div className="field-label" />
      <div className="field-body">
        <div className="field">
          <div className="control">
            <Button
              type="submit"
              disabled={disabled}
              className={`button ${className}`}
              {...rest}
            >
              {label}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Field({ label, placeholder, help, onChange, ...rest }) {
  const horizontal = useContext(HorizontalContext);
  return (
    <div className={`field ${horizontal ? "is-horizontal" : ""}`}>
      <div className="field-label is-normal">
        <label className="label">{label}</label>
      </div>
      <div className="field-body">
        <div className="field">
          <div className="control">
            <input
              className="input"
              type="text"
              placeholder={placeholder}
              onChange={onChange}
              {...rest}
            />
          </div>
          <p className="help">{help}</p>
        </div>
      </div>
    </div>
  );
}

const Label = styled.label`
  min-width: 6em;
`;

const selectStyles = {
  option: (base, state) => ({
    ...base,
    color: "var(--color-stealth)",
    fontWeight: state.isSelected ? "bold" : "normal",
    // eslint-disable-next-line no-nested-ternary
    backgroundColor: state.isSelected
      ? "var(--color-data-blue-light)"
      : state.isFocused
      ? "var(--color-light-grey)"
      : "var(--color-white)",

    ":hover": {
      cursor: "pointer",
    },

    ":active": {
      ...base,
      backgroundColor:
        !state.isDisabled &&
        (state.isSelected ? "var(--color-data-blue)" : "var(--color-white)"),
    },
  }),

  control: base => ({
    ...base,
    borderRadius: 0,
    borderColor: "rgb(233, 233, 233)",
  }),

  menu: base => ({
    ...base,
    borderRadius: 0,
    marginTop: 0,
  }),

  placeholder: base => ({
    ...base,
    color: "#bcbcbc",
  }),

  singleValue: base => ({
    ...base,
    color: "var(--color-success)",
    fontWeight: "bold",
  }),
};



