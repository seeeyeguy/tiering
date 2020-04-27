import React, { useState } from "react";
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

export const InputField = ({ className, ...rest }) => {
  return <StyledInputField className={`input ${className}`} {...rest} />;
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
