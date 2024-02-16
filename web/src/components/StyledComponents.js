import React, { useState } from "react";
import ReactCurrencyField from "react-currency-input-field";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import styled from "styled-components";
import Tippy from "@tippy.js/react";
import {
  TitledBox as BaseTitledBox,
  SelectField,
  InputField as BaseInputField,
  TextAreaField as BaseTextAreaField,
} from "@pmo-common/react-components";
// eslint-disable-next-line import/no-unresolved
import VirtualizedSelectField from "react-select-virtualized";

export const StyledTable = styled.div`
  --custom-header-height: 2rem;

  flex-grow: 1;
  margin-bottom: 5rem;

  table {
    display: block;
    height: 100%;
    position: relative;
    background-color: var(--color-light-grey) !important;
    flex-grow: 1;

    /* Style the thead and any head cells */
    & > thead {
      border-right: 0.4em solid var(--color-stealth-light) !important;

      th {
        border-color: var(--color-stealth-light) !important;
        background-color: var(--color-stealth-light);
        color: var(--color-light-grey) !important;
        height: var(--custom-header-height) !important;
        padding: 0.5em;
        padding-left: 0.85em;
        color: white !important;
      }
    }

    /* Styles for the body */
    & > tbody {
      height: 30em;
      display: block;
      overflow-y: auto;
      overflow-x: visible;
      position: absolute;
      top: var(--custom-header-height);
      right: 0;
      left: 0;
      bottom: 0;
      background-color: var(--color-light-grey-dark);
      border-left: 1px solid var(--color-light-grey-dark);
      border-right: 1px solid var(--color-light-grey-dark);
      border-bottom: 1px solid var(--color-light-grey-dark);
    }

    /* Styles for all rows, and non-head cells */
    tr {
      display: table;
      table-layout: fixed;
      width: 100%;
      background-color: white;
      font-size: 0.85em;
      background-color: var(--color-white);

      &.is-selected {
        background-color: var(--color-data-blue) !important;
        color: var(--color-stealth) !important;

        & > td {
          border-color: var(--color-data-blue) !important;
        }
      }

      &:hover.is-selected {
        background-color: var(--color-data-blue-light) !important;
        color: var(--color-stealth) !important;

        & > td {
          border-color: var(--color-data-blue) !important;
        }
      }

      &:hover {
        background-color: var(--color-light-grey) !important;
        color: var(--color-stealth) !important;

        & > td {
          border-color: var(--color-light-grey-dark) !important;
        }
      }
    }
  }
`;

// Added this component to style ToolTip that downloads Tiering Formulas.
export const FloatRightAnchor = styled.a`
  float: right;
`;

export const PulledLeftItalics = styled.div`
  padding-top: 0.2em;
  font-style: italic;
  width: 100%;
  color: var(--color-medium-grey-lightest);
  text-align: left;
`;

export const PulledRightItalics = styled.div`
  padding-top: 0.2em;
  font-style: italic;
  width: 100%;
  color: var(--color-medium-grey-lightest);
  text-align: right;
`;

export const StyledSelect = styled(SelectField)`
  & > * {
    border-radius: 0 !important;
  }

  &.is-invalid {
    div {
      background-color: lightpink !important;
      border-color: var(--color-vibrant-red) !important;
      color: var(--color-vibrant-red-lightest) !important;
    }

    div[class*="option"] {
      &:hover {
        color: lightpink !important;
        background-color: var(--color-vibrant-red-lightest) !important;
      }
    }

    svg {
      color: var(--color-vibrant-red) !important;
    }

    span {
      background-color: var(--color-vibrant-red) !important;
    }
  }

  &.is-warning {
    div {
      background-color: var(--color-highlight-lighter) !important;
      border-color: var(--color-highlight) !important;
      color: var(--color-warning) !important;
    }

    div[class*="option"] {
      &:hover {
        color: var(--color-warning) !important;
        background-color: var(--color-highlight-lighter) !important;
      }
    }

    svg {
      color: var(--color-warning) !important;
    }

    span {
      color: var(--color-warning) !important;
    }
  }
`;

export const SelectTable = styled.table`
  display: block;
  height: 100%;
  position: relative;
  background-color: var(--color-light-grey) !important;
  flex-grow: unset;

  thead {
    border-right: 0.4em solid var(--color-stealth-light) !important;
    -webkit-user-select: none; /* Chrome/Safari */
    -moz-user-select: none; /* Firefox */
    -ms-user-select: none; /* IE10+ */
  }

  th {
    border-color: var(--color-stealth-light) !important;
    background-color: var(--color-stealth-light);
    color: var(--color-light-grey) !important;
  }

  tbody {
    height: 100%;
    display: block;
    overflow-y: auto;
    overflow-x: visible;
    position: revert !important;
    top: 27px;
    right: 0;
    left: 0;
    bottom: 0;
  }

  tr {
    display: table;
    table-layout: fixed;
    width: 100%;
    background-color: white;
    font-size: 0.85em;

    &.is-selected {
      background-color: var(--color-data-blue-light) !important;
      color: var(--color-stealth) !important;

      & > td {
        border-color: var(--color-data-blue) !important;
      }
    }

    &:hover.is-selected {
      background-color: var(--color-data-blue-light) !important;
      color: var(--color-stealth) !important;

      & > td {
        border-color: var(--color-data-blue) !important;
      }
    }

    &:hover {
      background-color: var(--color-light-grey) !important;
      color: var(--color-stealth) !important;
      cursor: pointer;

      & > td {
        border-color: var(--color-light-grey-dark) !important;
      }
    }
  }
`;

/**
 *
 * @param {import("react").PropsWithChildren<{
 *  onChange: (option: {label: string; value: string});
 *  [x: string]: any;
 * }>} props
 */
export const Select = ({ children, ...rest }) => {
  return (
    <StyledSelect menuPlacement="auto" {...rest}>
      {children}
    </StyledSelect>
  );
};

export const StyledInputField = styled(BaseInputField)`
  &.is-invalid {
    background-color: lightpink;
    border-color: var(--color-vibrant-red);
    color: var(--color-vibrant-red-lightest) !important;

    &::placeholder {
      color: var(--color-vibrant-red-lightest) !important;
    }
  }

  &.is-warning {
    background-color: var(--color-highlight-lighter) !important;
    border-color: var(--color-highlight) !important;
    color: var(--color-warning) !important;

    &::placeholder {
      color: var(--color-warning) !important;
    }
  }
`;

export const StyledTextAreaField = styled(BaseTextAreaField)`
  resize: none !important;

  &.is-warning {
    background-color: var(--color-highlight-lighter) !important;
    color: var(--color-warning) !important;

    border-color: var(--color-highlight) !important;

    &::placeholder {
      color: var(--color-warning) !important;
    }
  }
`;

export const StyledVirtualizedSelect = styled(VirtualizedSelectField)`
  & > * {
    border-radius: 0 !important;
  }
`;

export const VibrantTitledBox = styled(BaseTitledBox)`
  border: 0.2em solid var(--color-success) !important;
  h1 {
    font-size: 1.3em !important;
    color: var(--color-success) !important;
  }
`;

const InvisibleTippyOverlay = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;

  /* z-index: 999; */
  pointer-events: none;
`;

const faIconInfoBoxStyle = {
  position: "absolute",
  top: "15px",
  right: "20px",
  fontSize: "1em",
};

export const InputField = ({ className, ...rest }) => {
  return <StyledInputField className={`input ${className}`} {...rest} />;
};

const defaultIconColor = "var(--color-light-gray-darkest)";

export const InfoField = ({
  isSelect,
  hoverText,
  placement,
  reposition = false,
  top,
  right,
  iconColor,
  noBottomPad,
  delay,
  ...rest
}) => {
  return (
    <div
      style={{
        position: "relative",
        paddingBottom: noBottomPad ? "0px" : "10px",
      }}
    >
      <div
        style={
          reposition
            ? {
                ...faIconStyleField,
                top: top || defaultTop,
                right: right || defaultRightShift,
              }
            : { ...faIconStyleField }
        }
      >
        <Tippy
          content={hoverText}
          placement={placement || "bottom-end"}
          // style={{}}
          // The [,] array below tells Tippy to "use default values"
          // eslint-disable-next-line no-sparse-arrays
          delay={delay || [,]}
        >
          <span tabIndex="0">
            <FontAwesomeIcon
              className="fas"
              icon={faInfoCircle}
              style={{ color: iconColor || defaultIconColor }}
            />
          </span>
        </Tippy>
      </div>
      <>{isSelect ? <Select {...rest} /> : <InputField {...rest} />}</>
    </div>
  );
};

const defaultTop = "0px";
const defaultTopShift = "3px";
const defaultRightShift = "2px";

const faIconStyleField = {
  ...faIconInfoBoxStyle,
  top: defaultTopShift,
  right: defaultRightShift,
};

export const TextAreaField = ({ className, ...rest }) => {
  return <StyledTextAreaField className={`textarea ${className}`} {...rest} />;
};

function FieldWrapper({ title, isHorizontal = false, children }) {
  return (
    <div className={`field ${isHorizontal ? "is-horizontal" : ""}`}>
      {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className="label">{title}</label>
      <div className="control is-fullwidth">{children}</div>
    </div>
  );
}

export const VirtualizedSelect = ({ title, hoverText, ...rest }) => {
  const [showTippy, setShowTippy] = useState(false);

  return (
    <div
      style={{ position: "relative" }}
      onMouseEnter={() => setShowTippy(true)}
      onMouseLeave={() => setShowTippy(false)}
    >
      <FieldWrapper title={title} hoverText={hoverText}>
        <StyledVirtualizedSelect {...rest}></StyledVirtualizedSelect>

        {hoverText ? (
          <Tippy content={hoverText} visible={showTippy}>
            <InvisibleTippyOverlay />
          </Tippy>
        ) : (
          <></>
        )}
      </FieldWrapper>
    </div>
  );
};

export const CurrencyField = ({ id, className, title, value, onChange, ...rest }) => {
  return (
    <FieldWrapper title={title}>
      <ReactCurrencyField
        id={id}
        placeholder="$0"
        prefix="$"
        className={`input ${className}`}
        decimalLimit={2}
        value={value}
        {...rest}
      />
    </FieldWrapper>
  );
};
