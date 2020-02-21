import React from "react";
import styled from "styled-components";
import {
  TitledBox as BaseTitledBox,
  SelectField,
  InputField as BaseInputField,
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

export const Select = styled(SelectField)`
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
`;

export const StyledInputField = styled(BaseInputField)`
  &.is-invalid {
    background-color: lightpink;
    border-color: var(--color-vibrant-red);
    color: var(--color-vibrant-red-lightest) !important;

    &::placeholder {
      color: var(--color-vibrant-red-lightest) !important;
    }
  }
`;

export const StyledVirtualizedSelect = styled(VirtualizedSelectField)`
  & > * {
    border-radius: 0 !important;
  }
`;

export const VibrantTitledBox = styled(BaseTitledBox)`
  background-color: var(--color-highlight-lightest) !important;
  border-color: var(--color-highlight) !important;

  input {
    border-color: var(--color-highlight-lightish) !important;
  }

  button {
    background-color: var(--color-highlight);
    border-color: var(--color-highlight-lightish) !important;

    &:hover {
      border-color: var(--color-data-blue-dark) !important;
    }
  }
`;

export const InputField = ({ className, ...rest }) => {
  return <StyledInputField className={`input ${className}`} {...rest} />;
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

export const VirtualizedSelect = ({ title, ...rest }) => {
  return (
    <FieldWrapper title={title}>
      <StyledVirtualizedSelect {...rest} />
    </FieldWrapper>
  );
};
